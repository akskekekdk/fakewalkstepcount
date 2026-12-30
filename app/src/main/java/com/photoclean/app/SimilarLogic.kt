package com.photoclean.app

import kotlin.math.abs

/** 사진 지문: 가로/세로 밝기 변화 128비트 + 평균 색. size 는 파일이 바뀌었는지 확인용. */
data class PhotoHash(val h: Long, val v: Long, val rgb: Int, val size: Long) {
    fun distance(o: PhotoHash) = (h xor o.h).countOneBits() + (v xor o.v).countOneBits()

    /** 거의 한 가지 색이라 지문만으로는 구별할 수 없는 사진 */
    val isFlat get() = h.countOneBits() + v.countOneBits() < 8

    fun toLine(id: Long) = "$id $size $h $v $rgb"

    companion object {
        fun parseLine(line: String): Pair<Long, PhotoHash>? {
            val n = line.split(' ').map { it.toLongOrNull() ?: return null }
            if (n.size != 5) return null
            return n[0] to PhotoHash(n[2], n[3], n[4].toInt(), n[1])
        }
    }
}

/** 중복·비슷한 사진 묶기 계산 (단위 테스트 대상). */
object SimilarLogic {
    private const val GRID = 9

    /** 이 시간 안에 찍은 사진끼리는 '비슷함' 기준으로 비교 (연사·다시 찍기) */
    private const val BURST_MS = 2 * 60 * 1000L
    private const val BURST_DISTANCE = 14

    /** 시간이 떨어져 있으면 사실상 같은 사진만 (다시 저장한 복사본 등) */
    private const val COPY_DISTANCE = 3
    private const val COLOR_DIFF = 24

    /** ARGB 픽셀 → 지문. 너무 작은 그림은 null */
    fun hash(px: IntArray, w: Int, h: Int, fileSize: Long): PhotoHash? {
        if (w < GRID || h < GRID) return null
        val gray = IntArray(GRID * GRID)
        var tr = 0L
        var tg = 0L
        var tb = 0L
        for (gy in 0 until GRID) for (gx in 0 until GRID) {
            val x0 = gx * w / GRID
            val x1 = (gx + 1) * w / GRID
            val y0 = gy * h / GRID
            val y1 = (gy + 1) * h / GRID
            var r = 0L
            var g = 0L
            var b = 0L
            for (y in y0 until y1) for (x in x0 until x1) {
                val c = px[y * w + x]
                r += (c shr 16) and 0xFF
                g += (c shr 8) and 0xFF
                b += c and 0xFF
            }
            val n = (x1 - x0) * (y1 - y0)
            gray[gy * GRID + gx] = ((r * 299 + g * 587 + b * 114) / (1000L * n)).toInt()
            tr += r
            tg += g
            tb += b
        }
        var hh = 0L
        var vv = 0L
        for (y in 0 until 8) for (x in 0 until 8) {
            val i = y * GRID + x
            hh = (hh shl 1) or (if (gray[i] > gray[i + 1] + 2) 1L else 0L)
            vv = (vv shl 1) or (if (gray[i] > gray[i + GRID] + 2) 1L else 0L)
        }
        val n = w.toLong() * h
        val rgb = ((tr / n).toInt() shl 16) or ((tg / n).toInt() shl 8) or (tb / n).toInt()
        return PhotoHash(hh, vv, rgb, fileSize)
    }

    /** 대화·문서 캡처는 내용이 달라도 모양이 거의 같아서 따로 엄격하게 본다 */
    fun isScreenshot(p: Photo): Boolean =
        listOf(p.bucketName, p.name).any { it.contains("screenshot", true) || it.contains("스크린샷") }

    fun isSimilar(a: Photo, ha: PhotoHash, b: Photo, hb: PhotoHash): Boolean {
        val d = ha.distance(hb)
        if (ha.isFlat || hb.isFlat || isScreenshot(a) || isScreenshot(b)) {
            return d <= COPY_DISTANCE && a.size == b.size
        }
        for (s in intArrayOf(16, 8, 0)) {
            if (abs(((ha.rgb shr s) and 0xFF) - ((hb.rgb shr s) and 0xFF)) > COLOR_DIFF) return false
        }
        val limit = if (abs(a.dateMillis - b.dateMillis) <= BURST_MS) BURST_DISTANCE else COPY_DISTANCE
        return d <= limit
    }

    /**
     * 최신순 사진 목록 → 비슷한 것끼리 묶은 id 목록 (2장 이상만, 최신 묶음부터).
     * 묶음의 첫 사진하고만 비교해서, 조금씩 다른 사진이 꼬리를 물고 한 묶음이 되지 않게 한다.
     */
    fun group(all: List<Photo>, hashes: Map<Long, PhotoHash>): List<List<Long>> {
        class Group(val first: Photo, val hash: PhotoHash) { val ids = arrayListOf(first.id) }

        val groups = ArrayList<Group>()
        // 128비트를 4조각으로 나누면, 3비트 이하로 다른 두 지문은 적어도 한 조각이 똑같다
        val byPart = HashMap<Long, ArrayList<Group>>()
        fun parts(x: PhotoHash) = longArrayOf(
            x.h ushr 32, (1L shl 32) or (x.h and 0xFFFFFFFFL),
            (2L shl 32) or (x.v ushr 32), (3L shl 32) or (x.v and 0xFFFFFFFFL),
        )
        for (p in all) {
            val hp = hashes[p.id]?.takeIf { it.size == p.size } ?: continue
            var found: Group? = null
            var i = groups.size - 1
            while (i >= 0 && abs(groups[i].first.dateMillis - p.dateMillis) <= BURST_MS) {
                if (isSimilar(groups[i].first, groups[i].hash, p, hp)) { found = groups[i]; break }
                i--
            }
            val keys = parts(hp)
            if (found == null) {
                found = keys.asSequence().mapNotNull { k -> byPart[k]?.firstOrNull { isSimilar(it.first, it.hash, p, hp) } }.firstOrNull()
            }
            if (found != null) {
                found.ids.add(p.id)
            } else {
                val g = Group(p, hp)
                groups.add(g)
                keys.forEach { byPart.getOrPut(it) { ArrayList(1) }.add(g) }
            }
        }
        return groups.filter { it.ids.size > 1 }.map { it.ids }
    }

    /**
     * 화면에 보여줄 묶음. 각 묶음의 첫 사진이 '추천'(즐겨찾기 → 남긴 사진 → 용량 큰 순).
     * 한 장만 남았거나 모두 '남기기'한 묶음은 뺀다.
     */
    fun visibleGroups(base: List<Photo>, groups: List<List<Long>>, isKept: (Photo) -> Boolean): List<List<Photo>> {
        val byId = base.associateBy { it.id }
        return groups.mapNotNull { ids ->
            ids.mapNotNull { byId[it] }
                .takeIf { it.size > 1 && !it.all(isKept) }
                ?.sortedWith(
                    compareByDescending<Photo> { it.favorite }.thenByDescending { isKept(it) }.thenByDescending { it.size }
                )
        }
    }

    /** '나머지 고르기': 추천 사진·즐겨찾기·남긴 사진은 절대 고르지 않는다 */
    fun extras(group: List<Photo>, isKept: (Photo) -> Boolean): List<Long> =
        group.drop(1).filter { !it.favorite && !isKept(it) }.map { it.id }

    fun buildRows(groups: List<List<Photo>>): List<GridRow> {
        val rows = ArrayList<GridRow>()
        var i = 0
        groups.forEachIndexed { gi, g ->
            rows.add(GridRow.Header("비슷한 사진", g.size, gi))
            g.forEach { _ -> rows.add(GridRow.Item(i++)) }
        }
        return rows
    }
}

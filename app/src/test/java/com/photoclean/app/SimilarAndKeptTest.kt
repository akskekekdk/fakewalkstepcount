package com.photoclean.app

import android.Manifest
import android.net.Uri
import android.view.View
import android.widget.TextView
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowLooper
import java.io.File
import kotlin.random.Random

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class SimilarAndKeptTest {

    private fun photo(id: Long, date: Long, size: Long = 1000 + id, bucket: String = "Camera", fav: Boolean = false) =
        Photo(id, Uri.parse("content://x/$id"), "IMG_$id.jpg", date, size, bucket, bucket, favorite = fav)

    /** 굵은 무늬가 있는 가짜 사진. noise 만큼 픽셀 값이 흔들린다 */
    private fun picture(seed: Int, noise: Int, w: Int = 128, h: Int = 96): IntArray {
        val base = Random(seed).let { r -> IntArray(12 * 12) { r.nextInt(20, 235) } }
        val r = Random(seed * 31 + noise)
        return IntArray(w * h) { i ->
            val g = (base[(i / w * 12 / h) * 12 + i % w * 12 / w] + if (noise > 0) r.nextInt(-noise, noise + 1) else 0).coerceIn(0, 255)
            (0xFF shl 24) or (g shl 16) or (g shl 8) or g
        }
    }

    private fun hash(seed: Int, noise: Int, size: Long) = SimilarLogic.hash(picture(seed, noise), 128, 96, size)!!

    @Test
    fun hashIsStableForSamePictureAndDiffersForOthers() {
        assertTrue(hash(1, 0, 1).distance(hash(1, 12, 1)) <= 3)
        for (s in 2..60) assertTrue("seed $s", hash(1, 0, 1).distance(hash(s, 0, 1)) > 14)
        assertNull(SimilarLogic.hash(IntArray(16), 4, 4, 1))
        val h = hash(3, 0, 77)
        assertEquals(5L to h, PhotoHash.parseLine(h.toLine(5)))
        assertNull(PhotoHash.parseLine("깨진 줄"))
    }

    @Test
    fun groupsBurstsAndCopiesOnly() {
        val day = 86_400_000L
        val all = listOf(
            photo(1, 10 * day), photo(2, 10 * day - 1000), // 연사
            photo(3, 10 * day - 2000),                     // 바로 뒤에 찍은 다른 사진
            photo(4, 2 * day),                             // 1번의 오래된 복사본
            photo(5, day),
        )
        val hs = mapOf(1L to hash(1, 0, 1001), 2L to hash(1, 8, 1002), 3L to hash(2, 0, 1003), 4L to hash(1, 4, 1004), 5L to hash(5, 0, 1005))
        assertEquals(listOf(listOf(1L, 2L, 4L)), SimilarLogic.group(all, hs))
        // 파일 크기가 달라졌으면(편집) 옛 지문은 쓰지 않는다
        assertEquals(listOf(listOf(2L, 4L)), SimilarLogic.group(all, hs + (1L to hash(1, 0, 9))))
    }

    @Test
    fun farApartPhotosNeedNearlyIdenticalHash() {
        val a = PhotoHash(0x0F0F0F0F0F0F0F0FL, 0x33333333L, 0x808080, 1001)
        val b = a.copy(h = a.h xor 0xFFL, size = 1002) // 8비트 다름
        assertEquals(1, SimilarLogic.group(listOf(photo(1, 1000), photo(2, 500)), mapOf(1L to a, 2L to b)).size)
        assertEquals(0, SimilarLogic.group(listOf(photo(1, 10_000_000), photo(2, 500)), mapOf(1L to a, 2L to b)).size)
        // 색이 많이 다르면 묶지 않는다
        val c = a.copy(rgb = 0x208080, size = 1002)
        assertEquals(0, SimilarLogic.group(listOf(photo(1, 1000), photo(2, 500)), mapOf(1L to a, 2L to c)).size)
    }

    @Test
    fun screenshotsAndFlatPicturesNeedSameFileSize() {
        val s1 = photo(1, 1000, 500, "Screenshots")
        val s2 = photo(2, 900, 501, "Screenshots")
        val s3 = photo(3, 800, 500, "Screenshots")
        val h = hash(1, 0, 500)
        val m = mapOf(1L to h, 2L to h.copy(size = 501), 3L to h)
        assertEquals(listOf(listOf(1L, 3L)), SimilarLogic.group(listOf(s1, s2, s3), m))
        val flat = PhotoHash(0, 0, 0xFFFFFF, 1001)
        assertTrue(SimilarLogic.group(listOf(photo(1, 1000), photo(2, 900)), mapOf(1L to flat, 2L to flat.copy(size = 1002))).isEmpty())
    }

    @Test
    fun bestPhotoAndProtectedOnesAreNeverPreselected() {
        val a = photo(1, 5, 100)
        val b = photo(2, 4, 900)
        val c = photo(3, 3, 50, fav = true)
        val d = photo(4, 2, 10)
        val kept: (Photo) -> Boolean = { it.id == 4L }
        val g = SimilarLogic.visibleGroups(listOf(a, b, c, d), listOf(listOf(1, 2, 3, 4)), kept).single()
        assertEquals(listOf(3L, 4L, 2L, 1L), g.map { it.id })
        assertEquals(listOf(2L, 1L), SimilarLogic.extras(g, kept))
        assertTrue(SimilarLogic.visibleGroups(listOf(a), listOf(listOf(1, 2)), kept).isEmpty())
        assertTrue(SimilarLogic.visibleGroups(listOf(a, b), listOf(listOf(1, 2))) { true }.isEmpty())
    }

    @Test
    fun keptStorePersistsAndChecksSize() {
        val f = File.createTempFile("kept", ".txt")
        val p = photo(1, 5, 100)
        KeptStore(f).add(p)
        val again = KeptStore(f)
        assertTrue(again.isKept(p))
        assertFalse(again.isKept(p.copy(size = 101)))
        again.clear()
        assertFalse(KeptStore(f).isKept(p))
    }

    private fun field(a: MainActivity, name: String) =
        MainActivity::class.java.getDeclaredField(name).apply { isAccessible = true }

    /** 실제 화면에서: 남기기 → 안 본 사진에서 빠짐, 비슷한 사진 → 나머지만 선택 */
    @Test
    fun screensWork() {
        shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(
            Manifest.permission.READ_MEDIA_IMAGES, Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED,
        )
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup()
        val a = controller.get()
        fun settle() { Thread.sleep(300); ShadowLooper.idleMainLooper() }
        settle()
        fun v(id: Int) = a.findViewById<View>(id)
        fun text(id: Int) = a.findViewById<TextView>(id).text.toString()
        @Suppress("UNCHECKED_CAST")
        val all = field(a, "allPhotos").get(a) as MutableList<Photo>
        all.clear()
        all.addAll((1L..5L).map { photo(it, 100_000 - it) })
        @Suppress("UNCHECKED_CAST")
        val hs = field(a, "hashes").get(a) as MutableMap<Long, PhotoHash>
        listOf(1, 1, 1, 2, 3).forEachIndexed { i, seed -> hs[i + 1L] = hash(seed, i, 1001L + i) }

        v(R.id.chipUnseen).performClick(); settle()
        assertEquals("5장", text(R.id.gridCount))
        MainActivity::class.java.getDeclaredMethod("openViewer", Int::class.java).apply { isAccessible = true }.invoke(a, 0)
        v(R.id.btnKeep).performClick()
        assertEquals("2 / 5", text(R.id.counter)) // 보는 동안에는 '이전'으로 돌아갈 수 있게 남아 있음
        a.onBackPressedDispatcher.onBackPressed(); settle()
        assertEquals("4장", text(R.id.gridCount))

        v(R.id.chipSimilar).performClick(); settle()
        assertEquals("3장 · 1묶음", text(R.id.gridCount))
        v(R.id.btnSelect).performClick()
        assertEquals("추천 빼고 선택", text(R.id.btnSelectAll))
        v(R.id.btnSelectAll).performClick()
        assertEquals("2장 선택", text(R.id.selTitle)) // 남긴 1번이 추천 → 2, 3번만
        assertEquals(setOf(2L, 3L), field(a, "selected").get(a))
        v(R.id.btnSelectAll).performClick()
        assertEquals("사진 선택", text(R.id.selTitle))
        assertNotNull(a)
        controller.pause().stop().destroy()
    }
}

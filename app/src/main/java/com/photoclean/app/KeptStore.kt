package com.photoclean.app

import java.io.File

/**
 * '남기기'한 사진 기억 (기기에 저장, 한 줄에 "id 크기").
 * 크기도 함께 비교해서 편집했거나 번호가 재사용된 사진은 다시 '안 본 사진'이 된다.
 */
class KeptStore(private val file: File) {
    private val kept = HashMap<Long, Long>()

    init {
        runCatching {
            if (file.exists()) file.forEachLine { line ->
                val id = line.substringBefore(' ').toLongOrNull()
                val size = line.substringAfter(' ', "").toLongOrNull()
                if (id != null && size != null) kept[id] = size
            }
        }
    }

    val count get() = kept.size

    fun isKept(p: Photo) = kept[p.id] == p.size

    fun add(p: Photo) {
        if (isKept(p)) return
        kept[p.id] = p.size
        runCatching { file.appendText("${p.id} ${p.size}\n") }
    }

    fun clear() {
        kept.clear()
        file.delete()
    }
}

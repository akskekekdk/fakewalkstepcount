package com.photoclean.app

import android.content.Context
import androidx.appcompat.app.AppCompatDelegate
import com.google.android.material.color.MaterialColors

/** 화면 밝기 */
enum class NightMode(val label: String, val delegate: Int) {
    SYSTEM("시스템 설정 따름", AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM),
    LIGHT("라이트", AppCompatDelegate.MODE_NIGHT_NO),
    DARK("다크", AppCompatDelegate.MODE_NIGHT_YES),
}

/** 포인트 색 */
enum class Accent(val label: String, val style: Int, val color: Int) {
    FOREST("포레스트", R.style.PhotoClean_Accent_Forest, R.color.forest),
    OCEAN("오션", R.style.PhotoClean_Accent_Ocean, R.color.ocean),
    LAVENDER("라벤더", R.style.PhotoClean_Accent_Lavender, R.color.lavender),
    ROSE("로즈", R.style.PhotoClean_Accent_Rose, R.color.rose),
    MONO("모노", R.style.PhotoClean_Accent_Mono, R.color.mono),
}

/** 지금 고른 포인트 색이 반영된 테마 색 */
fun Context.themeColor(attr: Int): Int = MaterialColors.getColor(this, attr, 0)

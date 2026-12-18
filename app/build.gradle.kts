plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
val buildNr = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
android {
    namespace = "nl.docuapp.app"
    compileSdk = 34
    defaultConfig {
        applicationId = "nl.docuapp.app"
        minSdk = 26
        targetSdk = 34
        versionCode = buildNr
        versionName = "1.0.$buildNr"
    }
    signingConfigs {
        create("release") {
            storeFile = file("release.keystore")
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = "docuapp"
            keyPassword = System.getenv("KEYSTORE_PASSWORD")
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("release")
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies { implementation("androidx.webkit:webkit:1.11.0") }

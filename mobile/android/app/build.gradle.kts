import javax.inject.Inject

plugins {
    id("com.android.application")
}

// La web de l'app surt de la mateixa eina que la de l'iPhone: scripts/build.py. No es copia res a mà.
abstract class GeneraWww : DefaultTask() {
    @get:OutputDirectory abstract val sortida: DirectoryProperty
    @get:Internal abstract val script: RegularFileProperty
    @get:Inject abstract val ordres: ExecOperations

    @TaskAction
    fun genera() {
        ordres.exec {
            commandLine("python3", script.get().asFile.path, "--www", sortida.get().dir("www").asFile.path)
        }
    }
}

val generaWww = tasks.register<GeneraWww>("generaWww") {
    script.set(rootProject.layout.projectDirectory.file("../../scripts/build.py"))
    outputs.upToDateWhen { false }
}

// La clau de pujada no és al repositori: la posa qui signa, amb aquestes dues variables.
val clau: String? = System.getenv("MM_KEYSTORE")
val contrasenya: String? = System.getenv("MM_PASSWORD")

android {
    namespace = "cat.sergicastillo.multiversmodal"
    compileSdk = 36

    defaultConfig {
        applicationId = "cat.sergicastillo.multiversmodal"
        minSdk = 26
        targetSdk = 36
        versionCode = 3
        versionName = "1.0.0"
    }

    signingConfigs {
        if (clau != null && contrasenya != null) {
            create("pujada") {
                storeFile = file(clau)
                storePassword = contrasenya
                keyAlias = "pujada"
                keyPassword = contrasenya
            }
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.findByName("pujada")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(generaWww, GeneraWww::sortida)
    }
}

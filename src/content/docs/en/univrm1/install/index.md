---
title: "Install"
sourcePath: "docs/univrm1/install.md"
---
How to add UniVRM to your project.
You can either specify a git URL in UPM (Unity Package Manager) or import a unitypackage.

:::note[Verified version]

The package names, supported environments, and unitypackage contents on this page were checked against the UniVRM v0.131.5 source (`README.md`, `Packages/*/package.json`, and the script that builds the unitypackages).
The installation was not tried in Unity.

:::

## Supported Unity versions

According to the UniVRM README, UniVRM v0.128.0 and later supports **Unity 2022.3 LTS and later** (the `unity` field in each package's `package.json` in v0.131.5 is `2021.3`).
Both the .NET and IL2CPP scripting backends are supported, and the tested build targets are Standalone (Windows / Mac / Linux), iOS, Android, and WebGL.

For versions to use with older Unity, see [Legacy](#legacy) below.

## Required packages

UniVRM is split into three UPM packages.

| Package name | Display name in Package Manager | Folder in the repository | Contents | Depends on |
| --- | --- | --- | --- | --- |
| `com.vrmc.gltf` | UniGLTF | `Packages/UniGLTF` | Reading and writing glTF 2.0 (`.gltf`, `.glb`, `.zip`), UniUnlit shader | — |
| `com.vrmc.vrm` | VRM-1.0 | `Packages/VRM10` | Reading and writing VRM-1.0, conversion from VRM-0.x to VRM-1.0, MToon10 shader, VRM Animation (`.vrma`) | `com.vrmc.gltf` |
| `com.vrmc.univrm` | VRM | `Packages/VRM` | Reading and writing VRM-0.x (legacy), MToon (0.x) shader | `com.vrmc.gltf` |

Install one of the following combinations, depending on your use.

| Use | Packages to install |
| --- | --- |
| Work with VRM-1.0 (VRM-0.x files can also be loaded by converting them to VRM-1.0) | `com.vrmc.gltf`, `com.vrmc.vrm` |
| Work with both VRM-1.0 and VRM-0.x, each in its own format | `com.vrmc.gltf`, `com.vrmc.vrm`, `com.vrmc.univrm` |
| Work with VRM-0.x (legacy) only | `com.vrmc.gltf`, `com.vrmc.univrm` |
| Work with glTF only | `com.vrmc.gltf` |

For new applications and models, use the VRM-1.0 setup (`com.vrmc.gltf` and `com.vrmc.vrm`).

Keep all three packages at the same version (in v0.131.5, `com.vrmc.vrm` and `com.vrmc.univrm` depend on `com.vrmc.gltf` `0.131.5`).

### Role of each package

#### com.vrmc.gltf (UniGLTF)

- glTF 2.0 import / export (runtime and Editor)
- Editor import of `.gltf` and `.glb` (ScriptedImporter)
- `UniGLTF/UniUnlit` shader
- Sample: `GltfViewer`

#### com.vrmc.vrm (VRM-1.0)

- VRM-1.0 import / export (runtime and Editor)
- Editor import of `.vrm` (ScriptedImporter). For VRM-0.x files, it attempts conversion (migration) to VRM-1.0. For details, see [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/)
- MToon10 shaders (`VRM10/MToon10`, `VRM10/Universal Render Pipeline/MToon10`)
- Reading and writing VRM Animation (`.vrma`)
- Samples: `VRM10Viewer`, `VRM10FirstPersonSample`, `ClothSample`

#### com.vrmc.univrm (VRM, legacy)

- VRM-0.x import / export (runtime and Editor)
- Editor import of `.vrm`. It cannot load VRM-1.0 files
- MToon (0.x) shader (`VRM/MToon`)
- Samples: `SimpleViewer`, `FirstPersonSample`, `RuntimeExporterSample`, `AnimationBridgeSample`

For how to import the samples, see [Install UniVRM Sample](/en/api/sample/sample_install/). For shaders and build settings, see [Shaders to include in the project](/en/api/project/include_shaders/).

## Install with UPM (git URL)

To install from a git URL, [git](https://git-scm.com/) must be installed on your PC and `git` must be runnable from the `PATH` environment variable ([Unity Manual](https://docs.unity3d.com/Manual/upm-git.html)).

1. Open `Window` - `Package Manager` from the Unity menu
2. Choose `Add package from git URL...` from the `+` at the top left
3. Enter the package URL and press `Add`. Add `com.vrmc.gltf` first, then `com.vrmc.vrm` (and `com.vrmc.univrm` if needed)

![add package from git URL](/images/vrm10/from_git.jpg)

According to the UniVRM README, the URLs are on the [latest release](https://github.com/vrm-c/UniVRM/releases/latest) page.
A URL specifies the package folder in the repository with `?path=` and the version tag with `#`.
In the v0.131.5 repository, the packages are under the `Packages/` folder, so the URLs are as follows.

```txt title="Example for v0.131.5"
https://github.com/vrm-c/UniVRM.git?path=/Packages/UniGLTF#v0.131.5
https://github.com/vrm-c/UniVRM.git?path=/Packages/VRM10#v0.131.5
https://github.com/vrm-c/UniVRM.git?path=/Packages/VRM#v0.131.5
```

Always keep all three packages at the same version (`com.vrmc.vrm` and `com.vrmc.univrm` depend on `com.vrmc.gltf` of the same version).

If you write them directly in `Packages/manifest.json`, it looks like this.

```json title="Packages/manifest.json (v0.131.5, VRM-1.0 setup)"
{
  "dependencies": {
    "com.vrmc.gltf": "https://github.com/vrm-c/UniVRM.git?path=/Packages/UniGLTF#v0.131.5",
    "com.vrmc.vrm": "https://github.com/vrm-c/UniVRM.git?path=/Packages/VRM10#v0.131.5"
  }
}
```

:::caution[If git is not found]

If git is not installed, or cannot be found from `PATH`, Package Manager shows an error such as `No 'git' executable was found.`
Install git, then restart Unity and Unity Hub.
If you have more than one git, make sure the `git.exe` installed from [git-scm.com](https://git-scm.com/) (by default `C:\Program Files\Git\cmd\git.exe`) is the first one found in `PATH`.

:::

## Install with a unitypackage

Download the `.unitypackage` from the [latest release](https://github.com/vrm-c/UniVRM/releases/latest), and import it from the Unity menu `Assets` - `Import Package` - `Custom Package...`.

| File | Contents | Imported to |
| --- | --- | --- |
| `VRM-0.XXX.X_YYYY.unitypackage` | `com.vrmc.gltf` and `com.vrmc.vrm` (VRM-1.0, glTF) | `Packages/com.vrmc.gltf`, `Packages/com.vrmc.vrm` |
| `VRM_Samples-0.XXX.X_YYYY.unitypackage` | VRM-1.0 samples | `Assets/VRM10_Samples` |
| `UniVRM-0.XXX.X_YYYY.unitypackage` | `com.vrmc.gltf` and `com.vrmc.univrm` (VRM-0.x, legacy) | `Packages/com.vrmc.gltf`, `Packages/com.vrmc.univrm` |
| `UniVRM_Samples-0.XXX.X_YYYY.unitypackage` | VRM-0.x samples | `Assets/VRM_Samples` |

`0.XXX.X` is the UniVRM version, and `YYYY` is four alphanumeric characters (this is the naming used by the script that builds the unitypackages; the README writes it as `VRM-0.XXX.X-YYYY.unitypackage`).
To use both VRM-1.0 and VRM-0.x, import both `VRM-…` and `UniVRM-…`.

For installing the samples, see [Install UniVRM Sample](/en/api/sample/sample_install/).

## Check the installation

- In Package Manager, under `Packages - VRM Consortium`, the installed packages (`UniGLTF`, `VRM-1.0`, `VRM`) are listed with the same version
- The following appear in the Unity menu
  - `UniGLTF` (`com.vrmc.gltf`): `Export glTF...`, `Import glTF... (*.gltf|*.glb|*.zip)`, etc.
  - `VRM1` (`com.vrmc.vrm`): `Export VRM 1.0...`, etc.
  - `VRM0` (`com.vrmc.univrm`): `Version: UniVRM-0.131.5`, `Export VRM 0.x...`, `Import VRM 0.x...`, etc.
- There are no compile errors in the Console

Next, continue according to your goal.

- Create a model: [Create a VRM-1.0 model](/en/univrm1/vrm1_tutorial/)
- Integrate into an application: [UniVRM API](/en/api/). For the shaders to include in the build, see [Shaders to include in the project](/en/api/project/include_shaders/)
- Convert a VRM-0.x model: [Upgrade in the Editor](/en/univrm1/migrate_vrm0/migrate_editor/)

## Use with other glTF importers

By default, `com.vrmc.gltf` handles the Editor import of `.gltf` and `.glb`.
If you use it in the same project as another glTF importer such as UnityGLTF (`org.khronos.unitygltf`) or glTFast (`com.atteneder.gltfast`), add the following to Scripting Define Symbols so that UniGLTF's importer is no longer the default (checked in `GlbScriptedImporter.cs` and `GltfScriptedImporter.cs` in v0.131.5).

- `UNIGLTF_DISABLE_DEFAULT_GLB_IMPORTER`: `.glb`
- `UNIGLTF_DISABLE_DEFAULT_GLTF_IMPORTER`: `.gltf`

The old site pointed to [#2461](https://github.com/vrm-c/UniVRM/pull/2461) for using them together.

## Legacy

The rest of this page is information for older UniVRM and older Unity.

### Using older Unity

The UniVRM README has the following table of versions for older Unity. These versions are **not supported**.

| Unity | UniVRM | VRM-1.0 support |
| --- | --- | --- |
| 2021.3 | v0.112.0 | Yes |
| 2020.3 | v0.100.0 | Yes |
| 2019.3 | v0.99.1 | No |
| 2018.4 | v0.79.0 | No |

In the README table, the links in the 2021.3 and 2020.3 rows point to the v0.127.0 and v0.111.0 releases respectively, which do not match the versions shown. Check the release notes to decide which one to use.

### Package layout before v0.125.0

Before v0.125.0, shaders and other parts were in a separate package, `com.vrmc.vrmshaders` (VRMShaders), for a four-package layout.

- VRM-1.0: `com.vrmc.vrmshaders`, `com.vrmc.gltf`, `com.vrmc.vrm`
- To also use VRM-0.x, add `com.vrmc.univrm`

`com.vrmc.gltf`, `com.vrmc.vrm`, and `com.vrmc.univrm` depended on `com.vrmc.vrmshaders`, so they do not work without `com.vrmc.vrmshaders`.
The `UniUnlit`, `MToon`, and `MToon-1.0` shaders were in this package. In v0.125.0 they were merged into `com.vrmc.gltf` and others, and `com.vrmc.vrmshaders` was removed (according to the old site). Descriptions of the individual shaders are in [Shaders](/en/univrm/shaders/) (legacy).

In the repository at that time, the packages were under the `Assets/` folder.
The git URLs have the following form.

```json title="Example for v0.119.0"
{
  "dependencies": {
    "com.vrmc.vrmshaders": "https://github.com/vrm-c/UniVRM.git?path=/Assets/VRMShaders#v0.119.0",
    "com.vrmc.gltf": "https://github.com/vrm-c/UniVRM.git?path=/Assets/UniGLTF#v0.119.0",
    "com.vrmc.vrm": "https://github.com/vrm-c/UniVRM.git?path=/Assets/VRM10#v0.119.0",
    "com.vrmc.univrm": "https://github.com/vrm-c/UniVRM.git?path=/Assets/VRM#v0.119.0"
  }
}
```

The unitypackages were as follows.

- `VRM-x.y.z_XXXX.unitypackage` (`com.vrmc.vrmshaders`, `com.vrmc.gltf`, `com.vrmc.vrm`)
- `UniVRM-x.y.z_XXXX.unitypackage` (`com.vrmc.vrmshaders`, `com.vrmc.gltf`, `com.vrmc.univrm`)

The old installation steps for VRM-0.x are in [Install the UniVRM package](/en/univrm/install/univrm_install/).

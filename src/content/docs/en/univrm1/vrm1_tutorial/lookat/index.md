---
title: "LookAt settings"
sourcePath: "docs/univrm1/vrm1_tutorial/lookat.md"
---
LookAt is a feature that turns the eyes toward a target point (moves the gaze).
The fields are defined in [VRMC_vrm.lookAt](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.md) in the official specification.

The field names on screen are checked against the UniVRM v0.131.5 source. The images show the legacy screen, and some field names may differ from v0.131.5.

## Where to configure

In the Inspector of the `VRM10Object` asset, set `Select GUI` to `LookAt` ([VrmObject and Extract](/en/univrm1/vrm1_tutorial/vrm_object/)).

![img](/images/vrm10/tutorial/vrm_lookat_settings.jpg)

| Field | Description |
|------|------|
| `Offset From Head` | The LookAt origin. Specified as a position relative to the Head bone |
| `Look At Type` | `bone` or `expression` |
| `HorizontalOuter`, `HorizontalInner`, `VerticalDown`, `VerticalUp` | Range of eye movement (see below) |

## LookAt types

VRM-1.0 LookAt has two types: `bone` and `expression`. Set one of them to match the model.

| Type | What it moves | Output unit |
|------|-----------|-----------|
| `bone` | Rotation of the Humanoid `leftEye` and `rightEye` bones | Angle (degrees) |
| `expression` | The `lookUp`, `lookDown`, `lookLeft`, `lookRight` Expressions | Expression weight (0–1) |

With `expression`, you can build the look at Expressions with any of MorphTarget, MaterialColor, or TextureTransform.
Below are an example built with MorphTargets and an example built with TextureTransform. Both use `expression` for `Look At Type`.

### bone example

This example uses `Alicia`.
The default of `Look At Type` is `bone`.

Eye bones (`LeftEye`, `RightEye`) must be assigned in the Humanoid.

![img](/images/vrm10/tutorial/alicia_humanoid.jpg)

Set `Look At Type` to `bone`.

![img](/images/vrm10/tutorial/lookat_bone.jpg)

![img](/images/vrm10/tutorial/lookat_bone_anim.gif)

Continue to [Checking the behavior](#checking-the-behavior).

### expression example 1: built with MorphTargets

This example uses `new_seedsan`.
Build the look at Expressions using the eye BlendShapes.

| preset      | expression                                              |
|-------------|---------------------------------------------------------|
| `lookLeft`  | ![img](/images/vrm10/tutorial/expression_lookleft.jpg)  |
| `lookRight` | ![img](/images/vrm10/tutorial/expression_lookright.jpg) |
| `lookUp`    | ![img](/images/vrm10/tutorial/expression_lookup.jpg)    |
| `lookDown`  | ![img](/images/vrm10/tutorial/expression_lookdown.jpg)  |

Set `Look At Type` to `expression`, and set `Curve Y Range Degree` of each range to 1 (see [Adjusting the range of movement](#adjusting-the-range-of-movement)).

![img](/images/vrm10/tutorial/lookat_expression.jpg)

![img](/images/vrm10/tutorial/lookat_expression_anim.gif)

Continue to [Checking the behavior](#checking-the-behavior).

### expression example 2: built with TextureTransform

This example uses `unity chan`.
Build the look at Expressions by shifting the UV (offset) of the eye texture.

> © Unity Technologies Japan/UCL

| preset      | expression                                  |
|-------------|---------------------------------------------|
| `lookLeft`  | ![img](/images/vrm10/tutorial/uv_left.jpg)  |
| `lookRight` | ![img](/images/vrm10/tutorial/uv_right.jpg) |
| `lookUp`    | ![img](/images/vrm10/tutorial/uv_up.jpg)    |
| `lookDown`  | ![img](/images/vrm10/tutorial/uv_down.jpg)  |

The settings are the same as example 1. Set `Look At Type` to `expression`, and set `Curve Y Range Degree` of each range to 1.

![img](/images/vrm10/tutorial/lookat_expression.jpg)

![img](/images/vrm10/tutorial/lookat_uv_anim.gif)

## Checking the behavior

LookAt works during Play.

1. Create a Cube in the scene (scale [0.1, 0.1, 0.1])
2. Set the Cube to `Look At Target` of the `Vrm10Instance` on the model in the scene
3. Set `Look At Target Type` of the `Vrm10Instance` to `SpecifiedTransform` (the default)
4. Press Play
5. Move the Cube and check that the eyes move

![img](/images/vrm10/tutorial/lookat_targettype.jpg)

This image shows the legacy screen. The legacy `VrmController` was renamed `Vrm10Instance`, `Gaze` was renamed `Look At Target`, and `Calc Yaw Pitch To Gaze` was renamed `SpecifiedTransform`.

If you set `Look At Target Type` to `YawPitchValue`, `Look At Target` is not used, and the eyes move by the angles given from a script with `Vrm10Instance.Runtime.LookAt.SetYawPitchManually(yaw, pitch)`.

During Play, `RuntimeInfo` in the `Vrm10Instance` Inspector shows the current yaw (-180 to +180 degrees) and pitch (-90 to +90 degrees).
Also, if you select `vrm-1.0/LookAt` from the Scene view tools, you can move the target point with a handle and check yaw and pitch in the Scene view.

## Adjusting the LookAt origin

`Head ボーンの位置` (Head bone position) + `Offset From Head` is the LookAt origin.
Set it to roughly between the eyes. The default for a model newly created in UniVRM is `[0, 0.06, 0]`.

Enter the value directly in `Offset From Head`.
You can also adjust the origin by moving a handle if you select `vrm-1.0/LookAt` from the Scene view tools (when `Draw Look At Gizmo` of the `Vrm10Instance` is enabled).

:::note[Relation to the HMD position]

In the official specification, this position (`offsetFromHeadBone`) is also intended as the position of a VR HMD, and it "can be used" to get and apply the position of the model's first-person viewpoint.
Whether this value is actually used as the first-person camera position depends on the application.

:::

## Adjusting the range of movement

Each of `HorizontalOuter`, `HorizontalInner`, `VerticalDown`, and `VerticalUp` has two values: `Curve X Range Degree` and `Curve Y Range Degree`.

LookAt calculates the angle between the following two directions.

* From the LookAt origin, the forward direction of the Head bone
* From the LookAt origin, the direction of the target point

The angle is split into Yaw (horizontal) and Pitch (vertical), and its absolute value is converted to the output with the following formula.

```txt
出力 = min(|角度|, Curve X Range Degree) / Curve X Range Degree × Curve Y Range Degree
```

### Curve X Range Degree

The upper limit of the input angle (0 to 90 degrees). The default is 90 degrees.

* Making it smaller moves the eyes more (faster) for the same angle
* Making it larger moves the eyes more slowly

### Curve Y Range Degree (for bone)

The rotation angle of the eye bones (0 to 90 degrees) when the input angle is at the upper limit. The default is 10 degrees.

If the angle clamped to the upper limit were given directly to the eye bones, they would often rotate too far, so this value reduces it to a suitable angle.
With the defaults, the eye bones rotate 10 degrees when the angle to the target point is 90 degrees. Between 0 and 90 degrees they rotate proportionally, and beyond 90 degrees they stay at 10 degrees.

For bone, inner and outer are separate for the left and right eyes.

| | `leftEye` | `rightEye` |
|-|-----------|------------|
| Looking left | `HorizontalOuter` | `HorizontalInner` |
| Looking right | `HorizontalInner` | `HorizontalOuter` |
| Looking down | `VerticalDown` | `VerticalDown` |
| Looking up | `VerticalUp` | `VerticalUp` |

### Curve Y Range Degree (for expression)

For expression, the output is not an angle but an Expression weight from 0 to 1.
Set it to `1`.

If `1` makes the movement too large, adjust it in one of these ways.

* Make `Curve Y Range Degree` smaller than `1`
* Adjust the settings of the look at Expressions (recommended)

For expression, a single Expression moves both eyes, so horizontally `HorizontalOuter` is used for both `lookLeft` and `lookRight`. `HorizontalInner` is not used.

## Related

- [VRMC_vrm.lookAt (official specification)](https://github.com/vrm-c/vrm-specification/blob/master/specification/VRMC_vrm-1.0/lookAt.md)
- [Expression settings](/en/univrm1/vrm1_tutorial/expression/)

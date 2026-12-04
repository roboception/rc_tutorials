# Grasp Teaching

## General Approach

CADMatch grasps are normally defined in the WebGUI, in the same way as in [SilhouetteMatch and SilhouetteMatchAI](https://doc.rc-cube.com/latest/en/silhouettematch.html). This is an interactive process: you click on the object surface to place a grasp, then move and rotate it into position. For more details, see [Setting of grasp points](https://doc.rc-cube.com/latest/en/cadmatch.html#sect-cadmatch-grasps).

This workflow is sufficient for most use cases. In some situations, however, the accuracy it delivers is not enough. Very long grippers, or grippers that contact the object at multiple distant points, are highly sensitive to rotational errors. For these cases, you can teach grasps using the robot instead.

![An example where placing the grasp through the GUI alone can be tricky: the gripper is very long, and therefore very sensitive to rotational errors. It contacts the object at two distant points, which makes an accurate definition even more important.](../_images/difficult-grasp-def.png)

*An example where placing the grasp through the GUI alone can be tricky: the gripper is very long, and therefore very sensitive to rotational errors. It contacts the object at two distant points, which makes an accurate definition even more important.*

## Grasp Teaching Using the Robot

#### NOTE
Before you can teach grasp points, make sure you have completed the [Hand-eye calibration](../rc_urcap/handeyecalibration.md) and can run detections in the “external” frame.

To teach grasp points using the robot, follow these steps:

1. Place a single object in the scene so that it is visible to the camera.

   #### NOTE
   If you cannot avoid having multiple objects in the scene, use a region of interest ([Region of interest](https://doc.rc-cube.com/latest/en/roi.html#sect-roi-definition)) or a pose prior ([Setting of pose priors](https://doc.rc-cube.com/latest/en/cadmatch.html#sect-cadmatch-pose-priors)) to restrict CADMatch to a single object.
2. Confirm that the CADMatch detections are robust, adjusting the detection parameters if necessary. The grasp teaching service rejects unstable detections.

   ![Using the TryOut section of the WebGUI, make sure that the object can be detected robustly in the scene](../_images/successful-detection.png)

   *Using the TryOut section of the WebGUI, make sure that the object can be detected robustly in the scene*
3. Move the robot so that the gripper is positioned as it would be to pick the object (see [Fig. 47](#general-approach)). This pose becomes the grasp definition. If this is the first (or only) grasp you are teaching, you can also reposition the object to fit the gripper better.

   ![Approach the desired grasping pose with the robot, and take note of the TCP pose (see the overlayed frame)](../_images/gripper-at-location2.png)

   *Approach the desired grasping pose with the robot, and take note of the TCP pose (see the overlayed frame)*
4. Record this TCP pose, or save it in a variable when running from a robot program. You can optionally pair each pose with a grasp_id.

   #### NOTE
   We provide an example KRL robot program for KUKA robots that teaches grasps using touch-up at our [github eki_examples](https://github.com/roboception/eki_examples/blob/master/examples/CADMatch/TeachGrasps/README_EN.md).
5. Repeat this for every grasp point you want to teach. **Once the first pose has been saved, the part must not be moved again.**
6. When you have finished recording TCP poses, move the robot out of the way and call the [detect_object_and_teach_grasps](https://doc.rc-cube.com/latest/en/cadmatch.html#expl-cadmatch-srv-detect-object-and-teach-grasps) CADMatch service. It takes the list of TCP poses (and, optionally, their grasp_ids) and converts them into grasp poses.
7. When the service finishes successfully, you can rename and edit the grasp points in the WebGUI. There you can also adjust advanced settings such as replication and priority (see [Setting of grasp points](https://doc.rc-cube.com/latest/en/cadmatch.html#sect-cadmatch-grasps) for more details). Each grasp carries the grasp_id of its corresponding TCP pose; grasps without a custom grasp_id receive a default, numbered ID.

   ![Once taught, the grasp point can be edited using the WebGUI](../_images/webgui-taught-grasp.png)

   *Once taught, the grasp point can be edited using the WebGUI*

---
sidebar_position: 2
description: "Learn about creating high-fidelity digital twins with Unity for humanoid robots"
---

# High-Fidelity Digital Twins with Unity

## Introduction to Unity Digital Twins

Unity provides a powerful platform for creating high-fidelity digital twins that complement physics-based simulation in Gazebo. While Gazebo excels at accurate physics simulation, Unity offers superior visual rendering capabilities, making it ideal for creating visually realistic digital twins of humanoid robots and their environments.

### Unity's Role in Digital Twin Architecture

Unity serves as the visualization layer in a dual-simulation approach:
- **Physics Simulation**: Handled by Gazebo for accurate physics
- **Visual Rendering**: Handled by Unity for high-quality graphics
- **Data Synchronization**: ROS 2 bridges both environments

## Setting Up Unity for Robotics

### Unity Version Requirements

For this course, we use Unity 2022.3 LTS (Long Term Support) version, which provides:
- Stability and long-term support
- Compatibility with robotics tools
- Extended release cycle

### Installing Unity Robotics Package

Unity provides specialized packages for robotics development:

```bash
# In Unity Package Manager, install:
- Unity Robotics Hub
- Unity Robotics Simulation Package
- ROS-TCP-Connector
```

## Unity Robotics Simulation Framework

### Scene Setup for Digital Twins

Creating a digital twin environment in Unity involves several key components:

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Std;

public class DigitalTwinManager : MonoBehaviour
{
    [SerializeField] private string rosIPAddress = "127.0.0.1";
    [SerializeField] private int rosPort = 10000;

    private ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.instance;
        ros.Initialize(rosIPAddress, rosPort);

        // Start listening for robot state updates
        ros.Subscribe<RobotStateMsg>("/robot_state", OnRobotStateReceived);
    }

    void OnRobotStateReceived(RobotStateMsg robotState)
    {
        // Update digital twin representation
        UpdateRobotPose(robotState);
    }

    void UpdateRobotPose(RobotStateMsg state)
    {
        // Update each joint in the Unity model
        foreach (var joint in state.joint_names)
        {
            var jointObj = GameObject.Find(joint);
            if (jointObj != null)
            {
                jointObj.transform.rotation = Quaternion.Euler(state.joint_positions);
            }
        }
    }
}
```

## Creating Humanoid Robot Models in Unity

### Importing Robot Models

Unity can import robot models from various formats:
- **URDF**: Import through Unity Robotics packages
- **FBX/GLB**: Standard 3D model formats
- **STL**: For basic geometric representations

### Setting Up Robot Articulation

```csharp
using UnityEngine;

public class HumanoidJointController : MonoBehaviour
{
    [System.Serializable]
    public class JointMapping
    {
        public string jointName;
        public Transform jointTransform;
        public float minAngle = -90f;
        public float maxAngle = 90f;
    }

    public JointMapping[] jointMappings;
    private ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.instance;
    }

    void Update()
    {
        // Update joint positions based on ROS messages
        foreach (var joint in jointMappings)
        {
            float targetAngle = GetJointAngleFromROS(joint.jointName);
            joint.jointTransform.localRotation = Quaternion.Euler(0, targetAngle, 0);
        }
    }

    float GetJointAngleFromROS(string jointName)
    {
        // Implementation to get joint angle from ROS topic
        // This would typically involve subscribing to joint state messages
        return 0f; // Placeholder
    }
}
```

## Unity-Gazebo Integration

### Synchronization Architecture

The Unity-Gazebo integration uses a bridge pattern:

1. **Gazebo** handles physics simulation
2. **Unity** handles visual rendering
3. **ROS 2** provides communication layer
4. **Custom bridge** synchronizes state between both

### Implementing the Bridge

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Geometry;
using RosMessageTypes.Sensor;

public class UnityGazeboBridge : MonoBehaviour
{
    [SerializeField] private string gazeboTopic = "/gazebo/model_states";
    [SerializeField] private string unityTopic = "/unity/robot_pose";

    private ROSConnection ros;

    void Start()
    {
        ros = ROSConnection.instance;

        // Subscribe to Gazebo model states
        ros.Subscribe<ModelStatesMsg>(gazeboTopic, OnGazeboModelStateReceived);

        // Publish Unity visualization updates
        InvokeRepeating("PublishUnityState", 0.033f, 0.033f); // ~30 FPS
    }

    void OnGazeboModelStateReceived(ModelStatesMsg msg)
    {
        // Update Unity models based on Gazebo physics
        for (int i = 0; i < msg.name.Count; i++)
        {
            string modelName = msg.name[i];
            var pose = msg.pose[i];
            var twist = msg.twist[i];

            UpdateUnityModel(modelName, pose, twist);
        }
    }

    void UpdateUnityModel(string modelName, Pose pose, Twist twist)
    {
        GameObject model = GameObject.Find(modelName);
        if (model != null)
        {
            model.transform.position = new Vector3(
                (float)pose.position.x,
                (float)pose.position.z,  // Unity Y is up
                (float)pose.position.y
            );

            model.transform.rotation = new Quaternion(
                (float)pose.orientation.x,
                (float)pose.orientation.z,
                (float)pose.orientation.y,
                (float)pose.orientation.w
            );
        }
    }

    void PublishUnityState()
    {
        // Publish Unity visualization state
        // This could include camera positions, lighting changes, etc.
    }
}
```

## Advanced Visualization Techniques

### Real-time Lighting and Shadows

Unity's lighting system can create realistic environments:

```csharp
using UnityEngine;

public class DynamicLighting : MonoBehaviour
{
    [SerializeField] private Light mainLight;
    [SerializeField] private float dayNightCycleSpeed = 0.1f;

    private float timeOfDay = 0f;

    void Update()
    {
        timeOfDay += Time.deltaTime * dayNightCycleSpeed;

        // Rotate light to simulate day/night cycle
        mainLight.transform.rotation = Quaternion.Euler(
            90 + 80 * Mathf.Sin(timeOfDay),
            0,
            0
        );

        // Adjust light intensity based on time of day
        float intensity = Mathf.Clamp01(0.5f + 0.5f * Mathf.Sin(timeOfDay));
        mainLight.intensity = intensity;
    }
}
```

### Material and Shader Optimization

For realistic humanoid robot materials:

```hlsl
Shader "Robot/MetallicRobot"
{
    Properties
    {
        _Color ("Color", Color) = (0.8, 0.8, 0.8, 1)
        _Metallic ("Metallic", Range(0, 1)) = 0.7
        _Smoothness ("Smoothness", Range(0, 1)) = 0.5
        _BumpMap ("Normal Map", 2D) = "bump" {}
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        LOD 200

        CGPROGRAM
        #pragma surface surf Standard fullforwardshadows
        #pragma target 3.0

        struct Input
        {
            float2 uv_MainTex;
        };

        sampler2D _BumpMap;
        fixed4 _Color;
        half _Metallic;
        half _Smoothness;

        void surf (Input IN, inout SurfaceOutputStandard o)
        {
            o.Albedo = _Color.rgb;
            o.Metallic = _Metallic;
            o.Smoothness = _Smoothness;
            o.Normal = UnpackNormal(tex2D(_BumpMap, IN.uv_MainTex));
            o.Alpha = _Color.a;
        }
        ENDCG
    }
}
```

## Performance Optimization

### Level of Detail (LOD) System

```csharp
using UnityEngine;

public class RobotLODSystem : MonoBehaviour
{
    [System.Serializable]
    public class LODLevel
    {
        public float distance;
        public GameObject model;
    }

    public LODLevel[] lodLevels;
    private Camera mainCamera;

    void Start()
    {
        mainCamera = Camera.main;
        UpdateLOD();
    }

    void Update()
    {
        UpdateLOD();
    }

    void UpdateLOD()
    {
        if (mainCamera == null) return;

        float distance = Vector3.Distance(transform.position, mainCamera.transform.position);

        foreach (var lod in lodLevels)
        {
            lod.model.SetActive(distance <= lod.distance);
        }
    }
}
```

### Occlusion Culling

Unity's occlusion culling system helps optimize rendering of complex environments:

```csharp
using UnityEngine;

public class OcclusionCullingManager : MonoBehaviour
{
    [SerializeField] private float updateInterval = 0.1f;

    private void Start()
    {
        StartCoroutine(UpdateOcclusionCulling());
    }

    private System.Collections.IEnumerator UpdateOcclusionCulling()
    {
        while (true)
        {
            // Unity handles occlusion culling automatically
            // This coroutine can be used for custom logic if needed
            yield return new WaitForSeconds(updateInterval);
        }
    }
}
```

## Creating Interactive Environments

### Environment Setup

Creating realistic environments for humanoid robot simulation:

```csharp
using UnityEngine;

public class EnvironmentSetup : MonoBehaviour
{
    [SerializeField] private GameObject[] environmentPrefabs;
    [SerializeField] private Transform environmentParent;

    [System.Serializable]
    public class EnvironmentObject
    {
        public string name;
        public GameObject prefab;
        public Vector3 position;
        public Vector3 rotation;
        public Vector3 scale = Vector3.one;
    }

    public EnvironmentObject[] environmentObjects;

    void Start()
    {
        CreateEnvironment();
    }

    void CreateEnvironment()
    {
        foreach (var envObj in environmentObjects)
        {
            GameObject instance = Instantiate(envObj.prefab, environmentParent);
            instance.transform.position = envObj.position;
            instance.transform.rotation = Quaternion.Euler(envObj.rotation);
            instance.transform.localScale = envObj.scale;
            instance.name = envObj.name;
        }
    }
}
```

## Quality Assurance for Unity Digital Twins

### Visual Fidelity Testing

- Compare Unity visuals with reference images
- Validate material properties and lighting
- Test performance across different hardware configurations

### Synchronization Validation

- Verify Unity models match Gazebo physics state
- Test timing consistency between systems
- Validate data integrity during transmission

## Best Practices

1. **Performance**: Maintain 30-60 FPS for real-time visualization
2. **Fidelity**: Balance visual quality with performance requirements
3. **Synchronization**: Ensure Unity and Gazebo states remain consistent
4. **Scalability**: Design systems that can handle multiple robots
5. **Extensibility**: Create modular systems for easy expansion

## Exercises

### Exercise 1: Unity Robot Model Import
Import a humanoid robot model into Unity and set up basic joint articulation.

### Exercise 2: Unity-Gazebo Bridge Implementation
Create a simple bridge that synchronizes a single robot's position between Gazebo and Unity.

### Exercise 3: Interactive Environment Creation
Build an interactive environment in Unity with physics properties that match the Gazebo simulation.

## Learning Objectives Review

After completing this chapter, you should be able to:
- Set up Unity for robotics digital twin applications
- Import and configure humanoid robot models in Unity
- Implement Unity-Gazebo synchronization systems
- Optimize Unity performance for real-time visualization
- Create high-fidelity environments for digital twins
- Apply best practices for Unity robotics development

## Next Steps

In the next chapter, we'll explore sensor simulation in digital twins, learning how to implement realistic sensor data generation in both Gazebo and Unity environments.
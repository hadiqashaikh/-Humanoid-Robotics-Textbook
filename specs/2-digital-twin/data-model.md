# Data Model: Module 2: The Digital Twin (Gazebo & Unity)

## Educational Content Structure

### Chapter
- **name**: String (e.g., "Physics Simulation in Gazebo")
- **description**: String (brief overview of chapter content)
- **learning_objectives**: Array of strings (specific learning goals)
- **prerequisites**: Array of strings (required knowledge)
- **sections**: Array of Section objects
- **exercises**: Array of Exercise objects

### Section
- **title**: String (section heading)
- **content**: String (educational content in Markdown format)
- **code_examples**: Array of CodeExample objects
- **diagrams**: Array of Diagram objects

### CodeExample
- **language**: String (e.g., "python", "xml", "csharp", "bash")
- **code**: String (actual code content)
- **description**: String (explanation of the code)
- **expected_output**: String (what the code should produce)

### Diagram
- **type**: String (e.g., "simulation-architecture", "sensor-data-flow")
- **description**: String (what the diagram illustrates)
- **source**: String (Mermaid, DrawIO, or other diagram source)

### Exercise
- **title**: String (exercise name)
- **description**: String (what the student needs to do)
- **difficulty**: Enum ("beginner", "intermediate", "advanced")
- **solution**: String (sample solution or guidance)
- **validation_criteria**: Array of strings (how to verify completion)

## Simulation-Specific Entities

### GazeboWorld
- **name**: String (world identifier)
- **description**: String (what the world represents)
- **models**: Array of GazeboModel objects
- **physics_properties**: PhysicsProperties object (gravity, friction, etc.)
- **lighting**: Array of Light objects

### GazeboModel
- **name**: String (model identifier)
- **sdf_file**: String (path to SDF model file)
- **pose**: Pose object (position and orientation)
- **plugins**: Array of Plugin objects (ROS 2 interfaces, sensors)

### PhysicsProperties
- **gravity**: Vector3 (x, y, z components of gravity)
- **ode_solver**: String (ODE solver type)
- **friction_model**: String (friction model type)
- **real_time_factor**: Float (real-time simulation factor)

### UnityScene
- **name**: String (scene identifier)
- **description**: String (what the scene represents)
- **game_objects**: Array of GameObject objects
- **lighting**: LightingSettings object
- **ros_integration**: ROSIntegration object

### GameObject
- **name**: String (object identifier)
- **components**: Array of Component objects (mesh, collider, etc.)
- **transform**: Transform object (position, rotation, scale)
- **materials**: Array of Material objects

## Sensor Models

### LiDARSensor
- **name**: String (sensor identifier)
- **type**: String ("lidar" or "ray")
- **range**: Float (maximum detection range)
- **resolution**: Float (angular resolution)
- **rays**: Integer (number of rays)
- **topic**: String (ROS topic for data output)
- **update_rate**: Float (frequency of data updates)

### DepthCamera
- **name**: String (sensor identifier)
- **type**: String ("depth_camera")
- **horizontal_fov**: Float (horizontal field of view)
- **image_width**: Integer (image width in pixels)
- **image_height**: Integer (image height in pixels)
- **near_clip**: Float (near clipping distance)
- **far_clip**: Float (far clipping distance)
- **topic**: String (ROS topic for data output)

### IMUSensor
- **name**: String (sensor identifier)
- **type**: String ("imu")
- **topic**: String (ROS topic for data output)
- **update_rate**: Float (frequency of data updates)
- **noise_parameters**: NoiseParameters object (sensor noise characteristics)

### NoiseParameters
- **mean**: Float (mean noise value)
- **stddev**: Float (standard deviation of noise)
- **bias**: Float (sensor bias)

## Digital Twin Architecture

### DigitalTwinSystem
- **name**: String (system identifier)
- **description**: String (what the system represents)
- **simulation_environment**: String ("gazebo" or "unity" or "both")
- **robot_model**: RobotModel object
- **sensor_configurations**: Array of SensorConfiguration objects
- **ros_interfaces**: Array of ROSInterface objects

### RobotModel
- **name**: String (robot identifier)
- **urdf_path**: String (path to URDF model)
- **mesh_files**: Array of String (paths to visual meshes)
- **collision_models**: Array of String (paths to collision models)
- **joints**: Array of Joint objects

### Joint
- **name**: String (joint identifier)
- **type**: String ("revolute", "prismatic", "fixed", etc.)
- **limits**: JointLimits object (position, velocity, effort limits)
- **dynamics**: JointDynamics object (friction, damping)

### JointLimits
- **lower**: Float (lower position limit)
- **upper**: Float (upper position limit)
- **velocity**: Float (maximum velocity)
- **effort**: Float (maximum effort)

### JointDynamics
- **friction**: Float (static friction)
- **damping**: Float (damping coefficient)

## Validation Rules

- All simulation examples must be reproducible and testable
- All sensor models must produce realistic data within expected ranges
- All ROS 2 interfaces must follow standard message types and conventions
- All learning objectives must be measurable and achievable
- All exercises must have clear validation criteria
- All digital twin components must synchronize properly between simulation environments
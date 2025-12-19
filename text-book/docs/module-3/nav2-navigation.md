---
title: "Nav2 for Humanoid Navigation and Path Planning"
sidebar_position: 4
description: "Learn to implement navigation and path planning for humanoid robots using Navigation2"
---

# Nav2 for Humanoid Navigation and Path Planning

## Introduction to Navigation2

Navigation2 (Nav2) is the standard navigation framework for ROS 2, providing comprehensive path planning, obstacle avoidance, and localization capabilities specifically designed for mobile robots. For humanoid robots, Nav2 offers specialized features to handle complex kinematics and movement patterns.

Nav2 includes:
- Global and local path planning
- Costmap management for obstacle representation
- Localization using AMCL and other methods
- Behavior trees for complex navigation behaviors
- Recovery behaviors for handling navigation failures

## Installing and Configuring Nav2

### Prerequisites
- ROS 2 Humble Hawksbill
- Navigation2 packages
- Compatible localization system (AMCL, SLAM toolbox, etc.)

### Installation

```bash
# Install Navigation2 packages
sudo apt update
sudo apt install ros-humble-navigation2 ros-humble-nav2-bringup
```

### Basic Configuration

Nav2 requires several configuration files to operate effectively:

1. **Costmap Parameters**: Define how obstacles are represented
2. **Planner Parameters**: Configure path planning algorithms
3. **Controller Parameters**: Set up trajectory following
4. **Behavior Tree**: Define navigation logic flow

## Global Path Planning Configuration

Global path planning determines the overall route from start to goal position:

### Available Planners
- **NavFn**: Potential field-based planner
- **Global Planner**: A* implementation
- **Theta*: Theta* implementation for any-angle planning
- **SMAC Planner**: Sampling-based motion planning for SE2/3 spaces

### Configuration Example

```yaml
# Global planner configuration
global_costmap:
  global_costmap:
    ros__parameters:
      update_frequency: 1.0
      publish_frequency: 1.0
      global_frame: map
      robot_base_frame: base_link
      use_sim_time: true
      rolling_window: false
      width: 100
      height: 100
      resolution: 0.05
      plugins: ["static_layer", "obstacle_layer", "inflation_layer"]
      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_subscribe_transient_local: true
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: true
        observation_sources: scan
        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: true
          marking: true
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.55
```

## Local Obstacle Avoidance Setup

Local path planning handles dynamic obstacle avoidance and trajectory following:

### Local Planner Types
- **DWB Controller**: Dynamic Window Approach-based local planner
- **TEB Controller**: Timed Elastic Band for smooth trajectories
- **MPC Controller**: Model Predictive Control for advanced dynamics

### Humanoid-Specific Considerations
- Adjust velocity limits for humanoid movement capabilities
- Configure footprint for bipedal robot shape
- Set appropriate safety margins for stability

### Controller Configuration Example
```yaml
# Controller server configuration for humanoid robot
controller_server:
  ros__parameters:
    controller_frequency: 20.0
    min_x_velocity_threshold: 0.001
    min_y_velocity_threshold: 0.5
    min_theta_velocity_threshold: 0.001
    progress_checker_plugin: "progress_checker"
    goal_checker_plugin: "goal_checker"
    controller_plugins: ["FollowPath"]

    # DWB Controller
    FollowPath:
      plugin: "dwb_core::DWBLocalPlanner"
      debug_trajectory_details: True
      min_vel_x: 0.0
      min_vel_y: -0.1
      max_vel_x: 0.5
      max_vel_y: 0.1
      max_vel_theta: 0.5
      min_speed_xy: 0.0
      max_speed_xy: 0.5
      min_speed_theta: 0.0
      acc_lim_x: 2.5
      acc_lim_y: 0.0  # Limited lateral acceleration for bipedal stability
      acc_lim_theta: 3.2
      decel_lim_x: -2.5
      decel_lim_y: 0.0
      decel_lim_theta: -3.2
      vx_samples: 20
      vy_samples: 5
      vtheta_samples: 20
      sim_time: 1.7
      linear_granularity: 0.05
      angular_granularity: 0.025
      transform_tolerance: 0.2
      xy_goal_tolerance: 0.25
      yaw_goal_tolerance: 0.15
      stateful: True
      global_frame: odom
      robot_base_frame: base_link
      odom_topic: odom
      publish_cost_grid_pc: False
      always_bounce_back: True
```

### Local Planner Configuration

```yaml
# Local planner configuration
local_costmap:
  local_costmap:
    ros__parameters:
      update_frequency: 5.0
      publish_frequency: 2.0
      global_frame: odom
      robot_base_frame: base_link
      use_sim_time: true
      rolling_window: true
      width: 3
      height: 3
      resolution: 0.05
      plugins: ["obstacle_layer", "voxel_layer", "inflation_layer"]
      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.4
      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: true
        observation_sources: scan
        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: true
          marking: true
```

## Dynamic Replanning and Navigation Recovery Behaviors

### Dynamic Replanning
Nav2 continuously monitors the environment and replans when:
- New obstacles are detected
- The current path becomes invalid
- The robot deviates significantly from the planned path

### Recovery Behaviors
When navigation fails, Nav2 can execute various recovery behaviors:
- **Clear Costmap**: Clear obstacle data from costmaps
- **Spin**: Rotate in place to clear obstacles
- **Backup**: Move backward to escape obstacles
- **Wait**: Pause navigation temporarily

### Behavior Tree Configuration

```xml
<!-- Example behavior tree -->
<BehaviorTree>
  <PipelineSequence name="NavigateWithReplanning">
    <RateController hz="1.0">
      <RecoveryNode number_of_retries="6">
        <GoalUpdatedValidator>
          <ComputePathToPose goal="{goal}" path="{path}" planner_id="GridBased"/>
          <RecoveryNode number_of_retries="2">
            <FollowPath path="{path}" controller_id="FollowPath"/>
            <ReactiveFallback name="FollowPathRecovery">
              <GoalReached goal="{goal}"/>
              <PathUpdatedValidator path="{path}"/>
              <RecoveryNode number_of_retries="2">
                <Spin spin_dist="1.57"/>
                <Wait wait_duration="5"/>
              </RecoveryNode>
            </ReactiveFallback>
          </RecoveryNode>
        </GoalUpdatedValidator>
      </RecoveryNode>
    </RateController>
  </PipelineSequence>
</BehaviorTree>
```

## Humanoid-Specific Navigation Parameters

Humanoid robots have unique navigation requirements due to their bipedal nature and stability constraints:

### Footprint Configuration
```yaml
# Robot footprint for humanoid
robot_radius: 0.3  # Adjust based on robot dimensions
footprint: [[-0.3, -0.2], [-0.3, 0.2], [0.3, 0.2], [0.3, -0.2]]
```

### Velocity and Acceleration Limits
```yaml
# Humanoid-specific velocity limits
max_vel_x: 0.5      # Forward velocity (m/s)
min_vel_x: -0.2     # Backward velocity (m/s)
max_vel_y: 0.1      # Lateral velocity (m/s) - limited for bipedal robots
max_vel_theta: 0.5  # Angular velocity (rad/s)
```

### Stability Considerations
- Lower velocity limits for smoother motion
- Increased safety margins for obstacle avoidance
- Specialized controllers for bipedal locomotion

## Nav2 Integration with Isaac ROS Perception Outputs

### Perception Data Integration
Nav2 can use perception data from Isaac ROS to improve navigation:

1. **Object Detection Integration**: Use Isaac ROS object detections to enhance costmaps
2. **Semantic Mapping**: Integrate semantic information for better path planning
3. **Dynamic Obstacle Tracking**: Track moving objects for improved safety

### Costmap Integration Example
```yaml
# Integrate Isaac ROS detections into costmap
obstacle_layer:
  plugin: "nav2_costmap_2d::ObstacleLayer"
  enabled: true
  observation_sources: scan isaac_detections
  scan:
    topic: /scan
    max_obstacle_height: 2.0
    clearing: true
    marking: true
  isaac_detections:
    topic: /detectnet/detections
    max_obstacle_height: 2.0
    clearing: true
    marking: true
    data_type: "PointCloud2"
    sensor_frame: "camera_link"
```

### Python Integration Example
```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import PointCloud2
from vision_msgs.msg import Detection2DArray
from builtin_interfaces.msg import Duration
from nav2_msgs.msg import Costmap

class IsaacROSNav2Integrator(Node):
    def __init__(self):
        super().__init__('isaac_ros_nav2_integrator')

        # Subscribe to Isaac ROS detections
        self.detection_subscription = self.create_subscription(
            Detection2DArray,
            '/detectnet/detections',
            self.detection_callback,
            10
        )

        # Publisher for enhanced costmap
        self.costmap_publisher = self.create_publisher(
            Costmap,
            '/global_costmap/costmap',
            10
        )

        # Timer for periodic costmap updates
        self.timer = self.create_timer(0.1, self.update_costmap)

        self.latest_detections = None

    def detection_callback(self, msg):
        """Process Isaac ROS detections and update costmap"""
        self.latest_detections = msg
        self.get_logger().info(f'Received {len(msg.detections)} detections from Isaac ROS')

        # Process detections and update costmap with semantic information
        self.process_detections_for_costmap(msg)

    def process_detections_for_costmap(self, detections_msg):
        """Convert Isaac ROS detections to costmap obstacles"""
        for detection in detections_msg.detections:
            # Extract bounding box and confidence
            bbox = detection.bbox
            confidence = detection.results[0].score if detection.results else 0.0

            # Only add high-confidence detections to costmap
            if confidence > 0.7:
                # Convert bounding box to obstacle points in costmap
                self.add_detection_to_costmap(bbox, confidence)

    def update_costmap(self):
        """Periodically update the costmap with new information"""
        if self.latest_detections:
            # Update costmap based on latest detections
            enhanced_costmap = self.generate_enhanced_costmap(self.latest_detections)
            self.costmap_publisher.publish(enhanced_costmap)

def main(args=None):
    rclpy.init(args=args)
    integrator = IsaacROSNav2Integrator()

    try:
        rclpy.spin(integrator)
    except KeyboardInterrupt:
        pass
    finally:
        integrator.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Performance Metrics and Evaluation Tools

### Navigation Metrics
- **Navigation Time**: Total time to reach goal
- **Path Length**: Actual distance traveled vs. optimal path
- **Success Rate**: Percentage of successful navigation attempts
- **Smoothness**: Trajectory smoothness and jerk minimization
- **Computational Efficiency**: CPU/GPU usage during navigation
- **Real-time Performance**: Ability to maintain target frequency for control loops

### Evaluation Tools
- **nav2_bringup evaluation tools**: Built-in tools for navigation assessment
- **Custom metrics**: Robot-specific performance indicators
- **Simulation-based evaluation**: Testing in Isaac Sim environments
- **Benchmarking suites**: Standardized tests for comparing navigation performance

### Performance Benchmarks
For humanoid robots, typical performance targets include:
- **Success Rate**: >90% in obstacle-free environments
- **Path Efficiency**: 1.5x optimal path length in simple environments
- **Response Time**: `2` seconds for path replanning with new obstacles
- **Real-time Performance**: Maintaining 30Hz+ control loop frequency
- **Localization Accuracy**: `10cm` error in static environments (when using VSLAM from Isaac ROS)

### Performance Optimization
- Adjust costmap resolution based on required precision
- Tune controller parameters for specific robot dynamics
- Optimize behavior tree for specific scenarios
- Use appropriate planners for environment types
- Monitor and optimize computational resource usage

## Nav2 Exercises and Validation Methods

### Exercise 1: Basic Navigation Setup
Configure Nav2 for a simple environment and navigate between waypoints, validating path planning and obstacle avoidance.

### Exercise 2: Isaac ROS Integration
Integrate Isaac ROS perception outputs with Nav2 costmaps and evaluate improved navigation performance.

### Exercise 3: Humanoid-Specific Navigation
Configure Nav2 specifically for humanoid robot parameters and test navigation with stability constraints.

## Troubleshooting and Best Practices

### Common Issues
- **Local minima**: Use appropriate planners and recovery behaviors
- **Oscillation**: Adjust controller parameters and velocity limits
- **Costmap issues**: Verify sensor data and transformation frames

### Best Practices
- Start with default parameters and tune gradually
- Use simulation for initial testing and parameter tuning
- Monitor navigation performance metrics continuously
- Implement proper safety checks and emergency stops
- Validate navigation on real hardware gradually

## Summary

Navigation2 provides a robust framework for humanoid robot navigation with extensive customization options. By understanding global and local path planning, recovery behaviors, and perception integration, you can create sophisticated navigation systems that enable humanoid robots to operate safely and effectively in complex environments.

## Next Steps

After learning about Nav2 navigation, see how all components integrate together in [Complete System Integration](./integration-overview.md). You may also want to review [Isaac Sim for Synthetic Data Generation](./isaac-sim.md) to understand how to generate training data for navigation systems, or explore [Isaac ROS for Perception Pipelines](./isaac-ros.md) to see how perception data enhances navigation capabilities.
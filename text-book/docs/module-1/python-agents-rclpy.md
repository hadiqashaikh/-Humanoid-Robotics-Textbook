---
sidebar_position: 3
description: "Learn how to create Python agents using rclpy for robot control"
---

# Python Agents with rclpy

## Introduction to rclpy

rclpy is the Python client library for ROS 2. It provides Python APIs that are conceptually similar to rcl (the C client library) and closely follow the design of the ROS 2 concept documentation. rclpy provides the interface between Python-based ROS 2 packages and the ROS 2 middleware implementation (rcl).

## Setting Up Python Nodes

### Basic Node Structure

Every Python node using rclpy follows a similar structure:

1. Initialize the rclpy library
2. Create a node instance
3. Spin the node to process callbacks
4. Clean up resources

```python
import rclpy
from rclpy.node import Node

class MyNode(Node):
    def __init__(self):
        super().__init__('node_name')
        # Initialize node components here

def main(args=None):
    rclpy.init(args=args)
    node = MyNode()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Creating Publishers

Publishers in rclpy are created using the `create_publisher()` method. You specify the message type, topic name, and quality of service (QoS) settings.

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class Talker(Node):
    def __init__(self):
        super().__init__('talker')
        self.publisher = self.create_publisher(String, 'chatter', 10)
        self.timer = self.create_timer(0.5, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    talker = Talker()

    try:
        rclpy.spin(talker)
    except KeyboardInterrupt:
        pass
    finally:
        talker.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Creating Subscribers

Subscribers are created using the `create_subscription()` method. You specify the message type, topic name, callback function, and QoS settings.

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class Listener(Node):
    def __init__(self):
        super().__init__('listener')
        self.subscription = self.create_subscription(
            String,
            'chatter',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)
    listener = Listener()

    try:
        rclpy.spin(listener)
    except KeyboardInterrupt:
        pass
    finally:
        listener.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Advanced rclpy Features

### Services and Clients

Services in rclpy allow for request/response communication patterns:

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalService(Node):
    def __init__(self):
        super().__init__('minimal_service')
        self.srv = self.create_service(
            AddTwoInts,
            'add_two_ints',
            self.add_two_ints_callback
        )

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning {response.sum}')
        return response

def main(args=None):
    rclpy.init(args=args)
    minimal_service = MinimalService()

    try:
        rclpy.spin(minimal_service)
    except KeyboardInterrupt:
        pass
    finally:
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

And the corresponding client:

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalClient(Node):
    def __init__(self):
        super().__init__('minimal_client')
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()

def main(args=None):
    rclpy.init(args=args)
    minimal_client = MinimalClient()
    response = minimal_client.send_request(1, 2)
    minimal_client.get_logger().info(f'Result: {response.sum}')

    minimal_client.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Actions

Actions provide a way to handle long-running tasks with feedback and goal management:

```python
from rclpy.action import ActionServer, GoalResponse, CancelResponse
from rclpy.node import Node
from example_interfaces.action import Fibonacci
import rclpy

class FibonacciActionServer(Node):
    def __init__(self):
        super().__init__('fibonacci_action_server')
        self._action_server = ActionServer(
            self,
            Fibonacci,
            'fibonacci',
            execute_callback=self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback)

    def goal_callback(self, goal_request):
        self.get_logger().info('Received goal request')
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        self.get_logger().info('Received cancel request')
        return CancelResponse.ACCEPT

    def execute_callback(self, goal_handle):
        self.get_logger().info('Executing goal...')

        feedback_msg = Fibonacci.Feedback()
        feedback_msg.sequence = [0, 1]

        for i in range(1, goal_handle.request.order):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Goal canceled')
                return Fibonacci.Result()

            feedback_msg.sequence.append(
                feedback_msg.sequence[i] + feedback_msg.sequence[i-1])

            goal_handle.publish_feedback(feedback_msg)
            time.sleep(1)

        goal_handle.succeed()
        result = Fibonacci.Result()
        result.sequence = feedback_msg.sequence
        self.get_logger().info('Goal succeeded')
        return result

def main(args=None):
    rclpy.init(args=args)
    fibonacci_action_server = FibonacciActionServer()

    try:
        rclpy.spin(fibonacci_action_server)
    except KeyboardInterrupt:
        pass
    finally:
        fibonacci_action_server.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    import time
    main()
```

## Creating Robot Control Agents

### Robot Movement Controller

Here's an example of a Python agent that controls robot movement:

```python
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
from sensor_msgs.msg import LaserScan
from std_msgs.msg import Bool
import math

class RobotController(Node):
    def __init__(self):
        super().__init__('robot_controller')

        # Publisher for robot velocity commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)

        # Subscriber for laser scan data
        self.scan_sub = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

        # Subscriber for movement enable/disable
        self.enable_sub = self.create_subscription(
            Bool,
            '/movement_enabled',
            self.enable_callback,
            10
        )

        # Timer for control loop
        self.timer = self.create_timer(0.1, self.control_loop)

        # Control parameters
        self.linear_speed = 0.5
        self.angular_speed = 0.5
        self.obstacle_distance = 1.0
        self.movement_enabled = True
        self.scan_data = None

        self.get_logger().info('Robot controller initialized')

    def scan_callback(self, msg):
        self.scan_data = msg.ranges

    def enable_callback(self, msg):
        self.movement_enabled = msg.data

    def control_loop(self):
        if not self.movement_enabled or self.scan_data is None:
            return

        # Check for obstacles in front
        front_scan = self.scan_data[len(self.scan_data)//2-30:len(self.scan_data)//2+30]
        min_distance = min(front_scan) if front_scan else float('inf')

        cmd_vel = Twist()

        if min_distance < self.obstacle_distance:
            # Turn to avoid obstacle
            cmd_vel.linear.x = 0.0
            cmd_vel.angular.z = self.angular_speed
        else:
            # Move forward
            cmd_vel.linear.x = self.linear_speed
            cmd_vel.angular.z = 0.0

        self.cmd_vel_pub.publish(cmd_vel)

def main(args=None):
    rclpy.init(args=args)
    controller = RobotController()

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        pass
    finally:
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Sensor Data Processing Agent

Here's an example of a Python agent that processes sensor data:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan
from std_msgs.msg import Float32
import numpy as np

class SensorProcessor(Node):
    def __init__(self):
        super().__init__('sensor_processor')

        # Subscriber for laser scan data
        self.scan_sub = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

        # Publisher for processed data
        self.distance_pub = self.create_publisher(Float32, '/closest_obstacle', 10)

        self.get_logger().info('Sensor processor initialized')

    def scan_callback(self, msg):
        # Process the laser scan data
        valid_ranges = [r for r in msg.ranges if not (math.isnan(r) or math.isinf(r))]

        if valid_ranges:
            closest_distance = min(valid_ranges)
            avg_distance = sum(valid_ranges) / len(valid_ranges)

            # Publish the closest obstacle distance
            distance_msg = Float32()
            distance_msg.data = closest_distance
            self.distance_pub.publish(distance_msg)

            self.get_logger().info(f'Closest: {closest_distance:.2f}m, Avg: {avg_distance:.2f}m')

def main(args=None):
    rclpy.init(args=args)
    processor = SensorProcessor()

    try:
        rclpy.spin(processor)
    except KeyboardInterrupt:
        pass
    finally:
        processor.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    import math
    main()
```

## Best Practices for Python Agents

### Error Handling and Logging

```python
import rclpy
from rclpy.node import Node
from rclpy.exceptions import ParameterNotDeclaredException
import traceback

class RobustNode(Node):
    def __init__(self):
        super().__init__('robust_node')

        # Set up parameters with defaults
        self.declare_parameter('timeout', 5.0)
        self.declare_parameter('max_retries', 3)

        self.timeout = self.get_parameter('timeout').value
        self.max_retries = self.get_parameter('max_retries').value

        # Use proper logging
        self.get_logger().info(f'Initialized with timeout={self.timeout}, retries={self.max_retries}')

    def safe_operation(self):
        retry_count = 0
        while retry_count < self.max_retries:
            try:
                # Your operation here
                result = self.perform_operation()
                return result
            except Exception as e:
                retry_count += 1
                self.get_logger().error(f'Operation failed (attempt {retry_count}): {str(e)}')
                if retry_count >= self.max_retries:
                    self.get_logger().error('Max retries reached, giving up')
                    raise
                # Add delay before retry if needed

    def perform_operation(self):
        # Your actual operation
        pass

def main(args=None):
    rclpy.init(args=args)
    robust_node = RobustNode()

    try:
        rclpy.spin(robust_node)
    except KeyboardInterrupt:
        robust_node.get_logger().info('Interrupted by user')
    except Exception as e:
        robust_node.get_logger().error(f'Unexpected error: {str(e)}')
        traceback.print_exc()
    finally:
        robust_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Exercises

### Exercise 1: Custom Message Publisher
Create a Python node that publishes custom messages containing robot status information (position, battery level, operational state).

### Exercise 2: Multi-Node System
Create a system with multiple nodes: a sensor node, a processing node, and a control node that communicate through topics.

### Exercise 3: Parameter Server Usage
Modify one of your nodes to use ROS 2 parameters for configuration instead of hardcoded values.

## Learning Objectives Review

After completing this chapter, you should be able to:
- Create Python nodes using rclpy with proper initialization and cleanup
- Implement publishers, subscribers, services, and clients in Python
- Use advanced features like actions for long-running tasks
- Create robot control agents that process sensor data and send commands
- Apply best practices for error handling and logging in Python agents
- Configure nodes using ROS 2 parameters

## Next Steps

In the next chapter, we'll explore how to model humanoid robots using URDF (Unified Robot Description Format).
---
sidebar_position: 2
description: "Learn about ROS 2 core concepts: nodes, topics, and services"
---

# ROS 2 Nodes, Topics, and Services

## Introduction to ROS 2

ROS 2 (Robot Operating System 2) is a flexible framework for writing robot software. It's a collection of tools, libraries, and conventions that aim to simplify the task of creating complex and robust robot behavior across a wide variety of robot platforms.

Unlike traditional operating systems, ROS 2 is not an actual operating system but rather a middleware that provides services designed for a heterogeneous computer cluster. It includes hardware abstraction, device drivers, libraries, visualizers, message-passing, package management, and more.

## Core Concepts

### Nodes

A node is an executable that uses ROS 2 to communicate with other nodes. Nodes are the fundamental building blocks of a ROS 2 system. Each node runs a specific task and can communicate with other nodes to perform complex robot behaviors.

**Key characteristics of nodes:**
- Each node runs a specific task or function
- Nodes can publish and subscribe to messages
- Nodes can provide and use services
- Nodes are typically written in C++ or Python
- Multiple nodes run simultaneously to create complex behaviors

Here's a simple example of creating a ROS 2 node in Python:

```python
import rclpy
from rclpy.node import Node

class MinimalNode(Node):

    def __init__(self):
        super().__init__('minimal_publisher')
        self.get_logger().info('Minimal node created')

def main(args=None):
    rclpy.init(args=args)
    minimal_node = MinimalNode()

    minimal_node.get_logger().info('Node is running...')

    # Keep the node running until interrupted
    try:
        rclpy.spin(minimal_node)
    except KeyboardInterrupt:
        pass

    # Clean up
    minimal_node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Topics and Messages

Topics are named buses over which nodes exchange messages. The publish/subscribe messaging paradigm allows for one-to-many communication, where multiple nodes can subscribe to the same topic and receive messages published to that topic.

**Key characteristics of topics:**
- Topics enable asynchronous communication
- One publisher can have multiple subscribers
- Messages are published and delivered asynchronously
- Topics use a simple type system for data exchange

Here's an example of a publisher node:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalPublisher(Node):

    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    minimal_publisher = MinimalPublisher()

    try:
        rclpy.spin(minimal_publisher)
    except KeyboardInterrupt:
        pass

    minimal_publisher.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

And here's a corresponding subscriber:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalSubscriber(Node):

    def __init__(self):
        super().__init__('minimal_subscriber')
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)
    minimal_subscriber = MinimalSubscriber()

    try:
        rclpy.spin(minimal_subscriber)
    except KeyboardInterrupt:
        pass

    minimal_subscriber.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Services

Services provide a request/response communication pattern, which is synchronous. A service has a client that sends a request and a server that processes the request and returns a response.

**Key characteristics of services:**
- Synchronous communication
- Request/response pattern
- Services use special message types with request and response fields
- Good for operations that have a clear beginning and end

Example service server:

```python
from add_two_ints_srv.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalService(Node):

    def __init__(self):
        super().__init__('minimal_service')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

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

    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Practical Example: Temperature Monitor

Let's create a more practical example that demonstrates the concepts of nodes, topics, and services working together:

```python
# temperature_monitor.py
import rclpy
from rclpy.node import Node
from std_msgs.msg import Float32
from example_interfaces.srv import SetBool

class TemperatureMonitor(Node):
    def __init__(self):
        super().__init__('temperature_monitor')

        # Publisher for temperature readings
        self.temp_publisher = self.create_publisher(Float32, 'temperature', 10)

        # Service to enable/disable monitoring
        self.enable_service = self.create_service(
            SetBool,
            'set_monitoring_enabled',
            self.set_monitoring_callback
        )

        # Timer to simulate temperature readings
        self.timer = self.create_timer(1.0, self.publish_temperature)
        self.temperature = 20.0  # Starting temperature
        self.monitoring_enabled = True

        self.get_logger().info('Temperature monitor node started')

    def publish_temperature(self):
        if self.monitoring_enabled:
            # Simulate temperature fluctuation
            import random
            self.temperature += random.uniform(-0.5, 0.5)

            msg = Float32()
            msg.data = self.temperature

            self.temp_publisher.publish(msg)
            self.get_logger().info(f'Current temperature: {self.temperature:.2f}°C')

    def set_monitoring_callback(self, request, response):
        self.monitoring_enabled = request.data
        response.success = True
        response.message = f'Monitoring {"enabled" if self.monitoring_enabled else "disabled"}'
        self.get_logger().info(response.message)
        return response

def main(args=None):
    rclpy.init(args=args)
    temp_monitor = TemperatureMonitor()

    try:
        rclpy.spin(temp_monitor)
    except KeyboardInterrupt:
        pass

    temp_monitor.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Exercises

### Exercise 1: Simple Publisher-Subscriber
Create a publisher node that publishes the current time and a subscriber that prints the received time. Use the `builtin_interfaces.msg.Time` message type.

### Exercise 2: Custom Service
Create a service that takes two strings as input and returns the concatenated result.

### Exercise 3: Temperature Alert System
Extend the temperature monitor example to publish alerts when the temperature goes above or below certain thresholds.

## Learning Objectives Review

After completing this chapter, you should be able to:
- Explain what ROS 2 nodes are and their role in a robot system
- Implement publishers and subscribers using topics for asynchronous communication
- Create and use services for synchronous request/response communication
- Understand the differences between topics and services and when to use each
- Create basic ROS 2 nodes in Python

## Next Steps

In the next chapter, we'll explore how to create Python agents using rclpy and implement more sophisticated robot control systems.
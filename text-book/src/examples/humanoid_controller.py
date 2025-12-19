#!/usr/bin/env python3

"""
ROS 2 Humanoid Robot Control Example

This script demonstrates the core concepts of ROS 2 including:
- Nodes
- Publishers and subscribers
- Services
- Basic robot control patterns

To run this example, you need to have ROS 2 installed with Python support.
"""

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Float32
from example_interfaces.srv import AddTwoInts
from geometry_msgs.msg import Twist
import time
import math


class HumanoidController(Node):
    """
    A simple humanoid robot controller that demonstrates ROS 2 concepts
    """

    def __init__(self):
        super().__init__('humanoid_controller')

        # Create publishers for different robot functions
        self.cmd_vel_publisher = self.create_publisher(Twist, 'cmd_vel', 10)
        self.status_publisher = self.create_publisher(String, 'robot_status', 10)

        # Create subscribers to receive data
        self.sensor_subscriber = self.create_subscription(
            Float32,
            'sensor_data',
            self.sensor_callback,
            10
        )

        # Create a service server
        self.service = self.create_service(
            AddTwoInts,
            'calculate_distance',
            self.calculate_distance_callback
        )

        # Create a timer for periodic control updates
        self.timer = self.create_timer(0.5, self.control_loop)

        self.sensor_value = 0.0
        self.movement_enabled = True

        self.get_logger().info('Humanoid Controller initialized')

    def sensor_callback(self, msg):
        """Callback function for sensor data"""
        self.sensor_value = msg.data
        self.get_logger().info(f'Received sensor data: {self.sensor_value}')

    def calculate_distance_callback(self, request, response):
        """Service callback to calculate distance"""
        response.sum = request.a + request.b
        self.get_logger().info(f'Calculated distance: {request.a} + {request.b} = {response.sum}')
        return response

    def control_loop(self):
        """Main control loop"""
        if self.movement_enabled:
            # Create a movement command
            cmd = Twist()

            # Simple movement pattern based on sensor data
            cmd.linear.x = min(0.5, max(-0.5, self.sensor_value * 0.1))
            cmd.angular.z = math.sin(time.time()) * 0.3  # Gentle turning

            # Publish the command
            self.cmd_vel_publisher.publish(cmd)

            # Publish status
            status_msg = String()
            status_msg.data = f'Moving at linear: {cmd.linear.x:.2f}, angular: {cmd.angular.z:.2f}'
            self.status_publisher.publish(status_msg)


def main(args=None):
    """Main function to run the humanoid controller"""
    rclpy.init(args=args)

    controller = HumanoidController()

    try:
        # Create a client to test the service
        client = controller.create_client(AddTwoInts, 'calculate_distance')
        while not client.wait_for_service(timeout_sec=1.0):
            controller.get_logger().info('Waiting for service...')

        # Send a request to the service
        request = AddTwoInts.Request()
        request.a = 10
        request.b = 20

        future = client.call_async(request)
        rclpy.spin_until_future_complete(controller, future)

        if future.result() is not None:
            controller.get_logger().info(f'Service response: {future.result().sum}')
        else:
            controller.get_logger().error('Service call failed')

        # Run the controller
        rclpy.spin(controller)

    except KeyboardInterrupt:
        controller.get_logger().info('Interrupted by user')
    finally:
        controller.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
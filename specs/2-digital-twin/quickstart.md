# Quickstart Guide: Module 2: The Digital Twin (Gazebo & Unity)

## Prerequisites

Before starting this module, ensure you have:

- Basic ROS 2 knowledge (nodes, topics, services, launch files, parameters)
- A Linux or Ubuntu environment (recommended: Ubuntu 22.04 LTS)
- Administrative access to install software
- Git installed on your system
- Basic understanding of physics concepts (gravity, collisions, forces)

## Environment Setup

### 1. Install Gazebo Harmonic

```bash
# Add Gazebo repository
sudo apt update && sudo apt install wget
wget https://packages.osrfoundation.org/gazebo.gpg -O /usr/share/keyrings/gazebo-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/gazebo-archive-keyring.gpg] http://packages.osrfoundation.org/gazebo/ubuntu-stable $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/gazebo.list > /dev/null

# Update and install Gazebo
sudo apt update
sudo apt install gz-harmonic
```

### 2. Install Unity Hub and Unity 2022.3 LTS

1. Download Unity Hub from https://unity.com/download
2. Install Unity Hub
3. Through Unity Hub, install Unity 2022.3 LTS
4. Install the Unity Robotics Package through the Unity Package Manager

### 3. Install ROS 2 Humble with Simulation Tools

```bash
# Install Gazebo ROS packages
sudo apt install ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros2-control

# Install Unity ROS TCP Connector (if using Unity)
sudo apt install ros-humble-rosbridge-suite
```

### 4. Install Docusaurus for the book

```bash
# Navigate to the book directory
cd ~/ros2-book

# Install dependencies if not already installed
npm install
```

## Running Your First Simulation

### 1. Create a basic Gazebo world

```bash
# Create a directory for your simulation
mkdir -p ~/gazebo_simulations/worlds
cd ~/gazebo_simulations/worlds

# Create a simple world file
cat > simple_world.sdf << EOF
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="simple_world">
    <physics type="ode">
      <gravity>0 0 -9.8</gravity>
    </physics>

    <include>
      <uri>model://ground_plane</uri>
    </include>

    <include>
      <uri>model://sun</uri>
    </include>

    <model name="simple_robot">
      <pose>0 0 0.5 0 0 0</pose>
      <link name="chassis">
        <collision name="collision">
          <geometry>
            <box>
              <size>1 1 0.2</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>1 1 0.2</size>
            </box>
          </geometry>
        </visual>
      </link>
    </model>
  </world>
</sdf>
EOF

# Launch the simulation
gz sim simple_world.sdf
```

### 2. Connect to ROS 2

```bash
# In another terminal, source ROS 2
source /opt/ros/humble/setup.bash

# Launch ROS 2 bridge to connect Gazebo to ROS 2
ros2 launch ros_gz_bridge parameter_bridge.launch.py
```

### 3. Navigate to the book

```bash
cd ~/ros2-book
npm start
```

Your book should now be accessible at http://localhost:3000

## Next Steps

1. Read Chapter 1: Physics Simulation in Gazebo
2. Follow the examples in your local environment
3. Complete the exercises at the end of each chapter
4. Practice with the provided simulation examples

## Troubleshooting

If you encounter issues:

- Ensure Gazebo and ROS 2 environments are properly sourced
- Check that the correct versions of all tools are installed
- Verify network connectivity for ROS 2 communication
- Consult the Gazebo and Unity documentation for platform-specific issues
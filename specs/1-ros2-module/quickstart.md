# Quickstart Guide: Module 1: The Robotic Nervous System (ROS 2)

## Prerequisites

Before starting this module, ensure you have:

- Basic Python knowledge (variables, functions, classes)
- A Linux or Ubuntu environment (recommended: Ubuntu 22.04 LTS)
- Administrative access to install software
- Git installed on your system

## Environment Setup

### 1. Install ROS 2 Humble Hawksbill

```bash
# Set locale
locale  # check for UTF-8
sudo locale-gen en_US.UTF-8
sudo update-locale LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8
export LANG=en_US.UTF-8

# Setup sources
sudo apt update && sudo apt install curl gnupg lsb-release
sudo curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

# Install ROS 2
sudo apt update
sudo apt install ros-humble-desktop
```

### 2. Install ROS 2 Python tools

```bash
sudo apt install python3-colcon-common-extensions
sudo apt install python3-rosdep
sudo rosdep init
rosdep update
```

### 3. Setup ROS 2 environment

```bash
source /opt/ros/humble/setup.bash
echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc
```

### 4. Install Docusaurus for the book

```bash
# Install Node.js (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Create book directory
mkdir -p ~/ros2-book
cd ~/ros2-book

# Initialize Docusaurus
npm init docusaurus@latest docs classic
```

## Running Your First ROS 2 Example

### 1. Create a workspace

```bash
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws
source /opt/ros/humble/setup.bash
colcon build
source install/setup.bash
```

### 2. Create a simple publisher/subscriber

```bash
cd ~/ros2_ws/src
ros2 pkg create --build-type ament_python my_publisher_subscriber
```

### 3. Navigate to the book

```bash
cd ~/ros2-book/docs
npm start
```

Your book should now be accessible at http://localhost:3000

## Next Steps

1. Read Chapter 1: ROS 2 Nodes, Topics, and Services
2. Follow the examples in your local environment
3. Complete the exercises at the end of each chapter
4. Practice with the provided code examples

## Troubleshooting

If you encounter issues:

- Ensure all environment variables are properly set
- Check that ROS 2 packages are properly sourced
- Verify Python versions are compatible (3.8+)
- Consult the ROS 2 documentation for distribution-specific issues
// @ts-check

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.

 @type {import('@docusaurus/plugin-content-docs').SidebarsConfig}
 */
const sidebars = {
  // By default, Docusaurus generates a sidebar from the docs folder structure
  tutorialSidebar: [
    {
      type: 'category',
      label: 'Module 1: The Robotic Nervous System (ROS 2)',
      items: [
        'module-1/ros2-nodes-topics-services',
        'module-1/python-agents-rclpy',
        'module-1/humanoid-urdf-modeling'
      ],
    },
  ],

  module2Sidebar: [
    {
      type: 'category',
      label: 'Module 2: The Digital Twin (Gazebo & Unity)',
      items: [
        'module-2/physics-simulation-gazebo',
        'module-2/unity-digital-twins',
        'module-2/sensor-simulation'
      ],
    },
  ],

  module3Sidebar: [
    {
      type: 'category',
      label: 'Module 3: The AI-Robot Brain (NVIDIA Isaac)',
      items: [
        'module-3/isaac-sim',
        'module-3/isaac-ros',
        'module-3/nav2-navigation',
        'module-3/integration-overview',
        'module-3/glossary',
        'module-3/troubleshooting',
        'module-3/assessments',
        'module-3/solutions'
      ],
    },
  ],

  module4Sidebar: [
    {
      type: 'category',
      label: 'Module 4: Vision-Language-Action (VLA)',
      items: [
        'module-4/voice-to-action',
        'module-4/vision-language-action',
        'module-4/llm-cognitive-planning',
        'module-4/integration-guide',
        'module-4/glossary',
        'module-4/troubleshooting',
        'module-4/assessments',
        'module-4/solutions'
      ],
    },
  ],

  // But you can create a sidebar manually
  /*
  tutorialSidebar: [
    'intro',
    'hello',
    {
      type: 'category',
      label: 'Tutorial',
      items: ['tutorial-basics/create-a-document'],
    },
  ],
   */
};

export default sidebars;

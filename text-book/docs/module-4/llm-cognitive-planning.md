---
sidebar_position: 4
description: "Learn to implement LLM-based cognitive planning with ROS 2 actions for robotic task execution"
---

# LLM-Based Cognitive Planning with ROS 2 Actions

## Introduction to Cognitive Planning

Cognitive planning represents the highest level of robotic intelligence, where Large Language Models (LLMs) are used to decompose complex high-level goals into executable sequences of robot actions. This chapter focuses on implementing LLM-based planning systems that can reason about tasks, handle exceptions, and adapt to dynamic environments while leveraging ROS 2 actions for reliable task execution.

### Key Components of Cognitive Planning Systems

1. **Task Decomposition**: Breaking down high-level goals into primitive actions
2. **Context Reasoning**: Understanding the current state and environment
3. **Plan Execution**: Coordinating ROS 2 actions to execute the plan
4. **Adaptation**: Handling unexpected situations and replanning

## Installing and Setting up LLM Integration

### Required Dependencies

```bash
# Install OpenAI library for API access
pip install openai

# Install alternative LLM libraries
pip install transformers torch
pip install anthropic  # For Claude integration
pip install langchain  # For LLM orchestration
pip install langchain-openai  # For OpenAI integration
pip install python-dotenv  # For environment variable management

# Install ROS 2 Python libraries
pip install rclpy
pip install actionlib_msgs
pip install std_msgs
```

### Environment Configuration

Create a `.env` file for API keys:

```bash
OPENAI_API_KEY=your_openai_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

### Basic LLM Integration Class

```python
import os
import openai
from dotenv import load_dotenv
import json

load_dotenv()

class LLMInterface:
    def __init__(self, model_name="gpt-4-turbo", provider="openai"):
        self.model_name = model_name
        self.provider = provider

        if provider == "openai":
            openai.api_key = os.getenv("OPENAI_API_KEY")
        elif provider == "anthropic":
            import anthropic
            self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

    def generate_response(self, prompt, max_tokens=1000, temperature=0.3):
        """Generate response from LLM"""
        if self.provider == "openai":
            response = openai.chat.completions.create(
                model=self.model_name,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=max_tokens,
                temperature=temperature
            )
            return response.choices[0].message.content

        elif self.provider == "anthropic":
            response = self.client.messages.create(
                model=self.model_name,
                max_tokens=max_tokens,
                temperature=temperature,
                messages=[{"role": "user", "content": prompt}]
            )
            return response.content[0].text

    def generate_json_response(self, prompt, max_tokens=1000, temperature=0.1):
        """Generate JSON-formatted response from LLM"""
        json_prompt = f"{prompt}\n\nRespond in valid JSON format."

        response = self.generate_response(json_prompt, max_tokens, temperature)

        # Extract JSON from response if it contains other text
        json_start = response.find('{')
        json_end = response.rfind('}') + 1

        if json_start != -1 and json_end != 0:
            json_str = response[json_start:json_end]
            try:
                return json.loads(json_str)
            except json.JSONDecodeError:
                # If direct parsing fails, try to fix common issues
                import re
                json_str = re.sub(r',(\s*[}\]])', r'\1', json_str)  # Remove trailing commas
                return json.loads(json_str)

        return response
```

## Task Decomposition Algorithms Configuration

### Hierarchical Task Network (HTN) Planning

```python
class HTNPlanner:
    def __init__(self, llm_interface):
        self.llm = llm_interface
        self.domain_knowledge = self._load_domain_knowledge()

    def _load_domain_knowledge(self):
        """Load domain-specific knowledge for task decomposition"""
        return {
            "actions": [
                "navigate_to", "grasp_object", "place_object", "open_gripper",
                "close_gripper", "move_arm", "detect_object", "wait", "approach_object"
            ],
            "objects": [
                "cup", "bottle", "plate", "food", "book", "pen", "laptop", "box"
            ],
            "locations": [
                "kitchen", "living_room", "bedroom", "office", "dining_table",
                "counter", "shelf", "refrigerator", "cabinet"
            ]
        }

    def decompose_task(self, high_level_goal, current_state=None):
        """Decompose high-level goal into primitive actions using LLM"""
        prompt = f"""
        Decompose the following high-level task into a sequence of primitive robotic actions.
        Each action must be from the available action set: {self.domain_knowledge['actions']}

        Current state: {current_state or 'Unknown'}

        Task: {high_level_goal}

        Available objects: {self.domain_knowledge['objects']}
        Available locations: {self.domain_knowledge['locations']}

        Respond with a JSON list of actions with parameters:
        {{
            "actions": [
                {{
                    "action": "action_name",
                    "parameters": {{"param1": "value1", "param2": "value2"}},
                    "description": "Brief description of why this action is needed"
                }}
            ]
        }}
        """

        return self.llm.generate_json_response(prompt)

    def validate_plan(self, plan):
        """Validate the generated plan for consistency and feasibility"""
        if not isinstance(plan, dict) or "actions" not in plan:
            return False, "Plan must be a dictionary with 'actions' key"

        actions = plan["actions"]
        if not isinstance(actions, list):
            return False, "Actions must be a list"

        valid_actions = set(self.domain_knowledge["actions"])

        for i, action in enumerate(actions):
            if not isinstance(action, dict):
                return False, f"Action at index {i} must be a dictionary"

            if "action" not in action:
                return False, f"Action at index {i} must have 'action' key"

            if action["action"] not in valid_actions:
                return False, f"Action '{action['action']}' at index {i} is not valid"

        return True, "Plan is valid"
```

### Goal-Based Planning

```python
class GoalBasedPlanner:
    def __init__(self, llm_interface):
        self.llm = llm_interface
        self.action_library = self._initialize_action_library()

    def _initialize_action_library(self):
        """Initialize library of known actions with preconditions and effects"""
        return {
            "navigate_to": {
                "preconditions": ["robot_is_mobile", "destination_is_known"],
                "effects": ["robot_at_destination"],
                "parameters": ["location"]
            },
            "grasp_object": {
                "preconditions": ["object_is_visible", "object_is_graspable", "end_effector_is_free"],
                "effects": ["object_is_grasped", "end_effector_is_occupied"],
                "parameters": ["object_id", "grasp_pose"]
            },
            "place_object": {
                "preconditions": ["object_is_grasped", "place_location_is_known"],
                "effects": ["object_is_placed", "end_effector_is_free"],
                "parameters": ["location"]
            },
            "detect_object": {
                "preconditions": ["sensor_is_functional"],
                "effects": ["object_location_known", "object_properties_known"],
                "parameters": ["object_type"]
            }
        }

    def plan_for_goal(self, goal_state, current_state):
        """Generate a plan to achieve the goal state from current state"""
        prompt = f"""
        Given the current state and a goal state, generate a sequence of actions to achieve the goal.

        Current state: {current_state}
        Goal state: {goal_state}

        Available actions: {list(self.action_library.keys())}
        Action details: {self.action_library}

        Provide a step-by-step plan in JSON format:
        {{
            "plan": [
                {{
                    "step": 1,
                    "action": "action_name",
                    "parameters": {{"param1": "value1"}},
                    "reasoning": "Why this action is chosen"
                }}
            ],
            "estimated_steps": number,
            "potential_obstacles": ["list", "of", "potential", "obstacles"]
        }}
        """

        plan = self.llm.generate_json_response(prompt)

        # Validate the plan
        is_valid, error_msg = self.validate_plan(plan)
        if not is_valid:
            raise ValueError(f"Invalid plan generated: {error_msg}")

        return plan

    def validate_plan(self, plan):
        """Validate the plan for correctness"""
        if not isinstance(plan, dict) or "plan" not in plan:
            return False, "Plan must contain 'plan' key"

        steps = plan["plan"]
        if not isinstance(steps, list):
            return False, "Plan steps must be a list"

        valid_actions = set(self.action_library.keys())

        for i, step in enumerate(steps):
            if not isinstance(step, dict):
                return False, f"Step {i} must be a dictionary"

            if "action" not in step:
                return False, f"Step {i} must have 'action' key"

            if step["action"] not in valid_actions:
                return False, f"Action '{step['action']}' in step {i} is not valid"

        return True, "Plan is valid"
```

## ROS 2 Action Integration for Complex Task Execution

### Cognitive Planning ROS Node

```python
import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String, Bool
from action_msgs.msg import GoalStatus
import json
import time

class CognitivePlannerNode(Node):
    def __init__(self):
        super().__init__('cognitive_planner')

        # Initialize LLM interface
        self.llm_interface = LLMInterface()
        self.htn_planner = HTNPlanner(self.llm_interface)
        self.goal_planner = GoalBasedPlanner(self.llm_interface)

        # Subscribers
        self.high_level_command_sub = self.create_subscription(
            String,
            '/high_level_command',
            self.command_callback,
            10
        )

        self.perception_feedback_sub = self.create_subscription(
            String,
            '/perception_feedback',
            self.perception_callback,
            10
        )

        # Publishers
        self.action_sequence_pub = self.create_publisher(
            String,
            '/action_sequence',
            10
        )

        self.planning_feedback_pub = self.create_publisher(
            String,
            '/planning_feedback',
            10
        )

        self.execution_status_pub = self.create_publisher(
            Bool,
            '/planning_active',
            10
        )

        # Action clients for monitoring execution
        self.active_action_clients = {}

        # State tracking
        self.current_state = {}
        self.is_planning = False

        self.get_logger().info('Cognitive Planner Node initialized')

    def command_callback(self, msg):
        """Handle high-level commands"""
        command_text = msg.data

        if self.is_planning:
            self.get_logger().warn('Already planning, ignoring new command')
            return

        self.is_planning = True
        self.execution_status_pub.publish(Bool(data=True))

        try:
            self.get_logger().info(f'Received high-level command: {command_text}')

            # Decompose the task
            plan = self.htn_planner.decompose_task(command_text, self.current_state)

            # Validate the plan
            is_valid, error_msg = self.htn_planner.validate_plan(plan)
            if not is_valid:
                raise ValueError(f"Plan validation failed: {error_msg}")

            # Publish the action sequence
            action_seq_msg = String()
            action_seq_msg.data = json.dumps(plan["actions"])
            self.action_sequence_pub.publish(action_seq_msg)

            # Publish feedback
            feedback_msg = String()
            feedback_msg.data = f"Generated plan with {len(plan['actions'])} actions for: {command_text}"
            self.planning_feedback_pub.publish(feedback_msg)

            self.get_logger().info(f'Published plan with {len(plan["actions"])} actions')

        except Exception as e:
            error_msg = f"Planning error: {str(e)}"
            self.get_logger().error(error_msg)

            feedback_msg = String()
            feedback_msg.data = error_msg
            self.planning_feedback_pub.publish(feedback_msg)

        finally:
            self.is_planning = False
            self.execution_status_pub.publish(Bool(data=False))

    def perception_callback(self, msg):
        """Update current state based on perception feedback"""
        try:
            perception_data = json.loads(msg.data)
            self.current_state.update(perception_data)

            self.get_logger().info(f'Updated current state with perception data: {list(perception_data.keys())}')
        except json.JSONDecodeError:
            self.get_logger().warn('Received invalid JSON perception data')
        except Exception as e:
            self.get_logger().error(f'Error processing perception data: {str(e)}')
```

### Action Execution Monitor

```python
class ActionExecutionMonitor:
    def __init__(self, node):
        self.node = node
        self.active_goals = {}
        self.execution_history = []

    def execute_action_sequence(self, action_sequence):
        """Execute a sequence of actions and monitor execution"""
        results = []

        for i, action in enumerate(action_sequence):
            self.node.get_logger().info(f'Executing action {i+1}/{len(action_sequence)}: {action["action"]}')

            try:
                # Create appropriate action client based on action type
                action_client = self._get_action_client(action["action"])

                # Send goal
                goal = self._create_action_goal(action)
                future = action_client.send_goal_async(goal)

                # Wait for result (with timeout)
                result = self._wait_for_action_result(action_client, future)

                # Record result
                result_info = {
                    "action": action,
                    "result": result,
                    "status": "success" if result else "failure",
                    "step": i + 1
                }

                results.append(result_info)
                self.execution_history.append(result_info)

                if not result:
                    self.node.get_logger().error(f'Action {action["action"]} failed')
                    return results  # Stop execution on failure

            except Exception as e:
                self.node.get_logger().error(f'Error executing action {action["action"]}: {str(e)}')

                result_info = {
                    "action": action,
                    "result": None,
                    "status": "error",
                    "error": str(e),
                    "step": i + 1
                }
                results.append(result_info)
                return results  # Stop execution on error

        return results

    def _get_action_client(self, action_type):
        """Get appropriate action client for the action type"""
        # This is a simplified version - in practice, you'd have specific clients
        # for navigation, manipulation, etc.
        if action_type.startswith('navigate'):
            return self.node.nav_client
        elif action_type.startswith('grasp') or action_type.startswith('place'):
            return self.node.manip_client
        else:
            # Generic action client
            return self.node.generic_client

    def _create_action_goal(self, action):
        """Create goal message for the specific action"""
        # Implementation depends on specific action types
        # This is a placeholder
        goal = type('Goal', (), {})()  # Create a dummy goal object

        for param_name, param_value in action.get("parameters", {}).items():
            setattr(goal, param_name, param_value)

        return goal

    def _wait_for_action_result(self, action_client, future, timeout=30.0):
        """Wait for action result with timeout"""
        import threading

        result = [None]
        finished = threading.Event()

        def set_result():
            try:
                rclpy.spin_until_future_complete(self.node, future, timeout_sec=timeout)
                result[0] = future.result()
                finished.set()
            except Exception as e:
                self.node.get_logger().error(f'Error getting action result: {str(e)}')
                finished.set()

        thread = threading.Thread(target=set_result)
        thread.start()
        thread.join(timeout=timeout)

        if not finished.is_set():
            self.node.get_logger().error('Action execution timed out')
            return None

        return result[0]
```

## Dynamic Replanning and Adaptation Behaviors

### Adaptive Planning System

```python
class AdaptivePlanner:
    def __init__(self, llm_interface):
        self.llm = llm_interface
        self.base_planner = HTNPlanner(llm_interface)
        self.execution_monitor = ActionExecutionMonitor(None)  # Will be set by main node
        self.recovery_strategies = self._initialize_recovery_strategies()

    def _initialize_recovery_strategies(self):
        """Initialize strategies for handling different types of failures"""
        return {
            "navigation_failure": [
                "try_alternative_path",
                "request_human_assistance",
                "use_different_navigation_method"
            ],
            "grasp_failure": [
                "reposition_robot",
                "try_different_grasp_pose",
                "request_object_be_repositioned"
            ],
            "object_not_found": [
                "search_in_different_location",
                "ask_for_object_location",
                "try_alternative_object"
            ],
            "environment_changed": [
                "replan_with_new_information",
                "verify_current_state",
                "update_plan_accordingly"
            ]
        }

    def handle_execution_failure(self, failed_action, failure_reason, current_state):
        """Handle execution failure and generate recovery plan"""
        prompt = f"""
        An action failed during execution. Generate a recovery plan.

        Failed action: {failed_action}
        Failure reason: {failure_reason}
        Current state: {current_state}

        Available recovery strategies: {self.recovery_strategies}

        Respond with recovery options in JSON format:
        {{
            "recovery_options": [
                {{
                    "strategy": "strategy_name",
                    "action_sequence": ["list", "of", "recovery", "actions"],
                    "confidence": float (0.0-1.0),
                    "estimated_time": float (seconds),
                    "requirements": ["list", "of", "requirements"]
                }}
            ],
            "recommended_option": "strategy_name",
            "explanation": "Why this option is recommended"
        }}
        """

        recovery_plan = self.llm.generate_json_response(prompt)
        return recovery_plan

    def replan_on_environment_change(self, original_goal, current_state, changes):
        """Generate new plan when environment changes"""
        prompt = f"""
        The environment has changed. Generate a new plan for the original goal.

        Original goal: {original_goal}
        Current state: {current_state}
        Changes: {changes}

        Respond with updated plan in JSON format:
        {{
            "updated_plan": [
                {{
                    "action": "action_name",
                    "parameters": {{"param1": "value1"}},
                    "reasoning": "Why this action is appropriate given the changes"
                }}
            ],
            "changes_accounted": ["list", "of", "how", "changes", "were", "accounted"],
            "confidence": float (0.0-1.0)
        }}
        """

        new_plan = self.llm.generate_json_response(prompt)
        return new_plan

    def continuous_planning(self, high_level_goal, execution_feedback):
        """Perform continuous planning based on execution feedback"""
        # Check if replanning is needed based on feedback
        needs_replanning = self._assess_need_for_replanning(execution_feedback)

        if needs_replanning:
            # Get current state and update the plan
            current_state = self._extract_current_state(execution_feedback)
            updated_plan = self.replan_on_environment_change(
                high_level_goal,
                current_state,
                execution_feedback.get("changes", {})
            )
            return updated_plan

        return None  # No replanning needed

    def _assess_need_for_replanning(self, feedback):
        """Determine if replanning is needed based on execution feedback"""
        # Check for failures, significant state changes, or new information
        if "failure" in feedback.get("status", "").lower():
            return True

        if "state_change" in feedback:
            state_change_magnitude = feedback.get("state_change_magnitude", 0)
            if state_change_magnitude > 0.5:  # Threshold for significant change
                return True

        if "new_information" in feedback:
            return True

        return False

    def _extract_current_state(self, feedback):
        """Extract current state from execution feedback"""
        # Implementation depends on feedback structure
        current_state = {}

        # Extract relevant state information
        for key in ["robot_position", "objects_detected", "task_progress", "obstacles"]:
            if key in feedback:
                current_state[key] = feedback[key]

        return current_state
```

## Context Maintenance and Multi-Turn Interaction

### Conversation Context Manager

```python
class ConversationContextManager:
    def __init__(self, max_history=10):
        self.max_history = max_history
        self.conversation_history = []
        self.current_context = {}

    def add_interaction(self, user_input, system_response, action_taken=None):
        """Add a new interaction to the conversation history"""
        interaction = {
            "timestamp": time.time(),
            "user_input": user_input,
            "system_response": system_response,
            "action_taken": action_taken,
            "context_snapshot": self.current_context.copy()
        }

        self.conversation_history.append(interaction)

        # Limit history size
        if len(self.conversation_history) > self.max_history:
            self.conversation_history = self.conversation_history[-self.max_history:]

    def get_relevant_context(self, current_request):
        """Get relevant context for current request"""
        # Use semantic search to find relevant past interactions
        relevant_interactions = []

        for interaction in self.conversation_history:
            # Simple keyword matching (in practice, use embeddings for better matching)
            if self._is_relevant(interaction, current_request):
                relevant_interactions.append(interaction)

        return {
            "recent_interactions": relevant_interactions,
            "current_context": self.current_context,
            "full_history": self.conversation_history
        }

    def _is_relevant(self, interaction, current_request):
        """Determine if an interaction is relevant to current request"""
        # Check if any keywords from current request appear in past interactions
        current_lower = current_request.lower()

        # Check user input and system response
        past_input = interaction["user_input"].lower()
        past_response = interaction["system_response"].lower()

        return any(keyword in past_input or keyword in past_response
                  for keyword in current_lower.split() if len(keyword) > 3)

    def update_context(self, new_context):
        """Update the current context with new information"""
        self.current_context.update(new_context)

    def get_context_summary(self):
        """Get a summary of the current context"""
        return {
            "active_goals": self.current_context.get("active_goals", []),
            "recent_actions": [i["action_taken"] for i in self.conversation_history[-5:] if i["action_taken"]],
            "objects_of_interest": self.current_context.get("objects_of_interest", []),
            "robot_status": self.current_context.get("robot_status", {}),
            "task_progress": self.current_context.get("task_progress", {})
        }
```

### Multi-Turn Planning Interface

```python
class MultiTurnPlanner:
    def __init__(self, llm_interface):
        self.llm = llm_interface
        self.context_manager = ConversationContextManager()
        self.adaptive_planner = AdaptivePlanner(llm_interface)
        self.planning_history = []

    def process_request(self, user_request, is_continuation=False):
        """Process a user request, potentially as part of a multi-turn interaction"""
        # Get relevant context
        context = self.context_manager.get_relevant_context(user_request)

        # Determine if this is a continuation of a previous task
        if is_continuation or self._is_continuation_request(user_request, context):
            response = self._handle_continuation(user_request, context)
        else:
            response = self._handle_new_request(user_request, context)

        # Update context
        self.context_manager.add_interaction(user_request, response)

        return response

    def _is_continuation_request(self, request, context):
        """Determine if this is a continuation of a previous task"""
        continuation_keywords = [
            "continue", "proceed", "next", "then", "after that",
            "keep going", "finish", "complete", "carry on"
        ]

        request_lower = request.lower()
        return any(keyword in request_lower for keyword in continuation_keywords)

    def _handle_continuation(self, request, context):
        """Handle a continuation request"""
        prompt = f"""
        This is a continuation of a previous interaction.
        Current context: {context}

        User request: {request}

        How should the system respond? Consider:
        - Current task in progress
        - What has been completed so far
        - What needs to happen next
        - Any errors or issues from previous steps

        Respond with continuation plan in JSON format:
        {{
            "action": "next_action_to_take",
            "parameters": {{"param1": "value1"}},
            "reasoning": "Why this is the appropriate continuation",
            "task_progress": "Update on overall task progress"
        }}
        """

        return self.llm.generate_json_response(prompt)

    def _handle_new_request(self, request, context):
        """Handle a new request"""
        # Decompose the high-level request
        try:
            plan = self.adaptive_planner.base_planner.decompose_task(request)

            # Validate the plan
            is_valid, error_msg = self.adaptive_planner.base_planner.validate_plan(plan)
            if not is_valid:
                return {"error": f"Plan validation failed: {error_msg}"}

            # Update context with the new task
            self.context_manager.update_context({
                "active_goals": [request],
                "current_plan": plan,
                "task_progress": "initialized"
            })

            return {
                "plan": plan,
                "status": "plan_generated",
                "message": f"Generated plan with {len(plan['actions'])} actions"
            }

        except Exception as e:
            return {"error": f"Planning failed: {str(e)}"}

    def handle_feedback(self, feedback):
        """Handle feedback from plan execution"""
        # Update context based on feedback
        self.context_manager.update_context({
            "last_feedback": feedback,
            "execution_status": feedback.get("status", "unknown")
        })

        # Check if replanning is needed
        if self._needs_replanning(feedback):
            # Generate recovery plan
            recovery_plan = self.adaptive_planner.handle_execution_failure(
                feedback.get("failed_action", {}),
                feedback.get("failure_reason", "unknown"),
                self.context_manager.get_context_summary()
            )

            return recovery_plan

        return {"status": "feedback_processed", "next_action": "continue"}

    def _needs_replanning(self, feedback):
        """Determine if replanning is needed based on feedback"""
        return feedback.get("status", "").lower() in ["failure", "error", "exception"]
```

## LLM-Based Planning Integration with VLA Pipeline

### Integrated VLA-Cognitive Planning System

```python
class IntegratedVLACognitiveSystem:
    def __init__(self, llm_interface):
        self.llm_interface = llm_interface

        # Initialize all components
        self.vision_language_processor = VisionLanguageIntegrator(None)  # ROS node will be passed
        self.cognitive_planner = MultiTurnPlanner(llm_interface)
        self.adaptive_planner = AdaptivePlanner(llm_interface)
        self.context_manager = ConversationContextManager()

        # State tracking
        self.robot_state = {}
        self.environment_state = {}
        self.task_state = {}

    def process_high_level_command(self, command):
        """Process a high-level command through integrated VLA and cognitive systems"""
        # 1. Parse the command using LLM
        parsed_command = self._parse_command(command)

        # 2. Get current environmental context using vision system
        env_context = self._get_environmental_context()

        # 3. Integrate vision, language, and cognitive planning
        integrated_plan = self._integrate_vla_cognitive(parsed_command, env_context)

        return integrated_plan

    def _parse_command(self, command):
        """Parse command using LLM understanding"""
        prompt = f"""
        Parse the following command to understand its intent, objects, locations, and required actions.

        Command: {command}

        Respond in JSON format:
        {{
            "intent": "high_level_intent",
            "target_objects": ["list", "of", "target", "objects"],
            "target_locations": ["list", "of", "target", "locations"],
            "required_capabilities": ["list", "of", "robot", "capabilities", "needed"],
            "expected_outcome": "description_of_expected_outcome"
        }}
        """

        return self.llm_interface.generate_json_response(prompt)

    def _get_environmental_context(self):
        """Get environmental context through vision-language integration"""
        # This would typically involve querying the vision system
        # For now, we'll simulate this
        return {
            "visible_objects": ["cup", "laptop", "chair"],
            "object_locations": {
                "cup": {"x": 1.0, "y": 2.0, "z": 0.8},
                "laptop": {"x": 1.2, "y": 2.1, "z": 0.8},
                "chair": {"x": 1.5, "y": 1.8, "z": 0.8}
            },
            "navigable_locations": ["kitchen", "living_room", "office"],
            "obstacles": [],
            "robot_capabilities": ["navigation", "manipulation", "grasping"]
        }

    def _integrate_vla_cognitive(self, parsed_command, env_context):
        """Integrate VLA and cognitive planning"""
        prompt = f"""
        Integrate vision-language-action understanding with cognitive planning.

        Parsed command: {parsed_command}
        Environmental context: {env_context}

        Generate an integrated plan that:
        1. Uses environmental information to ground the command
        2. Creates actionable steps considering robot capabilities
        3. Accounts for spatial relationships between objects
        4. Handles potential ambiguities or uncertainties

        Respond with integrated plan in JSON format:
        {{
            "integrated_steps": [
                {{
                    "step": 1,
                    "action_type": "navigation|manipulation|perception",
                    "description": "What to do in this step",
                    "parameters": {{"param1": "value1"}},
                    "grounding": "How this connects to environmental context",
                    "expected_outcome": "What should happen after this step",
                    "safety_checks": ["list", "of", "safety", "checks", "to", "perform"]
                }}
            ],
            "confidence": float (0.0-1.0),
            "ambiguity_level": "low|medium|high",
            "clarification_needed": "Any questions for the user"
        }}
        """

        return self.llm_interface.generate_json_response(prompt)

    def execute_integrated_plan(self, plan):
        """Execute the integrated plan with monitoring and adaptation"""
        results = []

        for step in plan["integrated_steps"]:
            # Check safety before executing
            safety_ok = self._perform_safety_checks(step["safety_checks"])
            if not safety_ok:
                return {"status": "execution_stopped", "reason": "safety_check_failed"}

            # Execute the step
            step_result = self._execute_step(step)
            results.append(step_result)

            # Update states based on execution result
            self._update_states(step, step_result)

            # Check if adaptation is needed
            if self._needs_adaptation(step_result):
                # Perform replanning
                updated_plan = self.adaptive_planner.continuous_planning(
                    plan.get("original_goal", ""),
                    self._get_current_state(),
                    {"last_step_result": step_result}
                )

                if updated_plan:
                    # Continue with updated plan
                    return self.execute_integrated_plan(updated_plan)

        return {"status": "success", "results": results, "plan_completed": True}

    def _perform_safety_checks(self, checks):
        """Perform safety checks before executing an action"""
        # Implementation of safety checks
        # This would typically involve checking:
        # - Collision avoidance
        # - Reachability of objects
        # - Environmental safety
        # - Robot joint limits
        return True  # Placeholder

    def _execute_step(self, step):
        """Execute a single step of the plan"""
        # This would interface with ROS 2 actions
        # Placeholder implementation
        return {
            "step": step,
            "status": "completed",
            "execution_time": 2.5,  # seconds
            "actual_outcome": "executed as expected"
        }

    def _update_states(self, step, result):
        """Update robot and environment states based on step execution"""
        # Update internal state representation
        self.task_state[step.get("step", 0)] = result
        self.robot_state["last_action"] = step.get("action_type")

    def _needs_adaptation(self, result):
        """Determine if adaptation is needed based on result"""
        return result.get("status") == "failed" or "error" in result.get("actual_outcome", "").lower()

    def _get_current_state(self):
        """Get the current state of the system"""
        return {
            "robot_state": self.robot_state,
            "environment_state": self.environment_state,
            "task_state": self.task_state
        }
```

## Performance Metrics and Evaluation Tools

### Planning Performance Monitor

```python
import time
import statistics
from datetime import datetime

class PlanningPerformanceMonitor:
    def __init__(self):
        self.metrics = {
            "planning_times": [],
            "success_rates": [],
            "task_completion_times": [],
            "replanning_events": [],
            "error_types": []
        }
        self.start_time = None

    def start_monitoring(self):
        """Start monitoring planning performance"""
        self.start_time = time.time()
        self.metrics = {key: [] for key in self.metrics.keys()}

    def record_planning_time(self, planning_time):
        """Record time taken for planning"""
        self.metrics["planning_times"].append(planning_time)

    def record_task_success(self, success, completion_time=None):
        """Record task success/failure and completion time"""
        self.metrics["success_rates"].append(1 if success else 0)
        if completion_time is not None:
            self.metrics["task_completion_times"].append(completion_time)

    def record_replanning_event(self, reason):
        """Record when replanning occurs"""
        self.metrics["replanning_events"].append({
            "timestamp": time.time(),
            "reason": reason,
            "cumulative_time": time.time() - self.start_time if self.start_time else 0
        })

    def record_error(self, error_type):
        """Record error type"""
        self.metrics["error_types"].append(error_type)

    def get_performance_report(self):
        """Generate performance report"""
        if not self.metrics["planning_times"]:
            return {"status": "No data collected yet"}

        report = {
            "time_period": time.time() - self.start_time if self.start_time else 0,
            "total_planning_operations": len(self.metrics["planning_times"]),
            "avg_planning_time": statistics.mean(self.metrics["planning_times"]),
            "median_planning_time": statistics.median(self.metrics["planning_times"]),
            "max_planning_time": max(self.metrics["planning_times"]),
            "min_planning_time": min(self.metrics["planning_times"]),
            "planning_time_std": statistics.stdev(self.metrics["planning_times"]) if len(self.metrics["planning_times"]) > 1 else 0
        }

        if self.metrics["success_rates"]:
            report["overall_success_rate"] = sum(self.metrics["success_rates"]) / len(self.metrics["success_rates"])

        if self.metrics["task_completion_times"]:
            report["avg_task_completion_time"] = statistics.mean(self.metrics["task_completion_times"])
            report["task_completion_std"] = statistics.stdev(self.metrics["task_completion_times"]) if len(self.metrics["task_completion_times"]) > 1 else 0

        report["total_replanning_events"] = len(self.metrics["replanning_events"])
        report["error_distribution"] = self._get_error_distribution()

        return report

    def _get_error_distribution(self):
        """Get distribution of error types"""
        if not self.metrics["error_types"]:
            return {}

        error_counts = {}
        for error_type in self.metrics["error_types"]:
            error_counts[error_type] = error_counts.get(error_type, 0) + 1

        return error_counts

    def save_metrics(self, filename=None):
        """Save metrics to file"""
        import json

        if filename is None:
            filename = f"planning_metrics_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"

        with open(filename, 'w') as f:
            json.dump(self.metrics, f, indent=2, default=str)

        return filename
```

## LLM Cognitive Planning Exercises and Validation Methods

### Exercise 1: Basic Task Decomposition

Implement a cognitive planning system that can:

1. Receive high-level commands like "Make me a simple meal and set the table"
2. Decompose the task into primitive actions using LLM
3. Validate the generated plan for feasibility
4. Execute the plan using ROS 2 actions

### Exercise 2: Adaptive Planning with Recovery

Enhance the system to handle failures:

1. Implement failure detection during plan execution
2. Create recovery strategies for common failure types
3. Generate alternative plans when the original plan fails
4. Test the system with simulated failures

### Exercise 3: Multi-Step Planning with Context

Build a system that maintains context across interactions:

1. Implement conversation context management
2. Handle multi-turn interactions where tasks span multiple commands
3. Maintain task progress and adapt to user modifications
4. Create a continuous planning system that updates plans based on new information

## Troubleshooting and Best Practices

### Common Issues and Solutions

1. **High Latency in Planning**:
   - Use faster LLM models for initial planning, detailed models for execution
   - Implement caching for common task patterns
   - Use hierarchical planning to break down complex tasks
   - Optimize prompts to reduce token usage

2. **Inconsistent Plan Generation**:
   - Use lower temperature settings for more consistent outputs
   - Implement structured prompting with clear formats
   - Validate generated plans before execution
   - Use multiple model calls and select the most consistent result

3. **Execution Failures**:
   - Implement robust error handling and recovery
   - Use state verification between plan steps
   - Include safety checks in the planning process
   - Implement graceful degradation strategies

4. **Context Drift**:
   - Limit conversation history to relevant information
   - Implement context reset mechanisms
   - Use embeddings to identify when context needs refreshing
   - Validate state assumptions before critical actions

### Best Practices

1. **Modular Design**: Separate planning, execution, and monitoring components
2. **Safety First**: Always include safety checks and fallbacks
3. **Validation**: Validate all generated plans before execution
4. **Monitoring**: Continuously monitor execution and plan quality
5. **Scalability**: Design for handling multiple concurrent tasks
6. **User Experience**: Provide clear feedback about planning status and progress

## Advanced Planning Patterns

### Hierarchical Task Networks (HTN) vs. STRIPS Planning

```python
class HTNVsStripsComparison:
    """Compare different planning approaches"""

    def __init__(self, llm_interface):
        self.llm = llm_interface

    def htn_approach(self, goal):
        """Use HTN-style planning (task decomposition)"""
        prompt = f"""
        Decompose the following goal using hierarchical task networks:
        Goal: {goal}

        Break down into high-level tasks first, then decompose each into primitive actions.

        Return hierarchical plan:
        {{
            "high_level_tasks": [
                {{
                    "task": "high_level_task_name",
                    "subtasks": ["list", "of", "subtasks"],
                    "primitive_actions": [
                        {{"action": "primitive", "params": {{"p": "v"}}}}
                    ]
                }}
            ]
        }}
        """
        return self.llm.generate_json_response(prompt)

    def strips_approach(self, goal):
        """Use STRIPS-style planning (state-based)"""
        prompt = f"""
        Plan for the following goal using STRIPS-style state-based planning:
        Goal: {goal}

        Consider initial state, action preconditions, and state transitions.

        Return state-based plan:
        {{
            "initial_state": "description_of_starting_conditions",
            "actions": [
                {{
                    "action": "action_name",
                    "preconditions": ["list", "of", "preconditions"],
                    "effects": ["list", "of", "state_changes"],
                    "next_state": "description_of_state_after_action"
                }}
            ],
            "goal_state": "description_of_desired_end_state"
        }}
        """
        return self.llm.generate_json_response(prompt)
```

### Reactive Planning Integration

```python
class ReactivePlanner:
    """Integrate reactive behaviors with deliberative planning"""

    def __init__(self, cognitive_planner):
        self.cognitive_planner = cognitive_planner
        self.reactive_rules = self._define_reactive_rules()

    def _define_reactive_rules(self):
        """Define rules for reactive behavior"""
        return [
            {
                "condition": "obstacle_detected_in_path",
                "action": "avoid_obstacle",
                "priority": 1
            },
            {
                "condition": "human_approaching",
                "action": "pause_and_yield_right_of_way",
                "priority": 2
            },
            {
                "condition": "grasp_failure",
                "action": "retry_with_different_approach",
                "priority": 3
            }
        ]

    def execute_with_reactivity(self, plan):
        """Execute plan while monitoring for reactive conditions"""
        current_step = 0

        while current_step < len(plan):
            # Check for reactive conditions
            reactive_action = self._check_reactive_conditions()

            if reactive_action:
                # Execute reactive action first
                self._execute_reactive_action(reactive_action)
                continue  # Check conditions again

            # Execute next planned action
            if current_step < len(plan):
                action = plan[current_step]
                result = self._execute_action(action)

                if result["success"]:
                    current_step += 1
                else:
                    # Handle failure - may need replanning
                    recovery_plan = self.cognitive_planner.handle_feedback({
                        "failed_action": action,
                        "failure_reason": result.get("error")
                    })
                    plan = recovery_plan.get("updated_plan", plan)
                    current_step = 0  # Restart with new plan

        return {"status": "completed", "final_state": "executed_with_reactivity"}

    def _check_reactive_conditions(self):
        """Check if any reactive conditions are met"""
        # This would interface with perception and monitoring systems
        # Return the highest priority applicable reactive action
        return None  # Placeholder

    def _execute_reactive_action(self, action):
        """Execute a reactive action"""
        # Implementation would interface with robot control systems
        pass
```

## Summary

In this chapter, you've learned to implement LLM-based cognitive planning for robotic systems:

- Setting up LLM integration for robotic planning applications
- Implementing task decomposition algorithms using hierarchical planning
- Integrating cognitive planning with ROS 2 actions for reliable execution
- Creating adaptive planning systems that handle failures and environmental changes
- Maintaining context across multi-turn interactions
- Implementing performance monitoring and evaluation tools
- Understanding advanced planning patterns and best practices

## Next Steps

Continue to [Complete System Integration](./integration-guide.md) to learn how to connect all components into a complete Vision-Language-Action system for humanoid robot control.
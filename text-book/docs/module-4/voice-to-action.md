---
sidebar_position: 2
description: "Learn to convert spoken commands into robotic actions using OpenAI Whisper"
---

# Voice-to-Action using OpenAI Whisper

## Introduction to Voice Processing

Voice-to-action systems form the foundation of natural language interaction with robots. These systems convert spoken commands into actionable robot behaviors, enabling intuitive human-robot interaction. In this chapter, you'll learn to implement voice processing pipelines using OpenAI Whisper for speech recognition.

### Key Components of Voice-to-Action Systems

1. **Speech Recognition**: Converting audio input to text
2. **Natural Language Processing**: Understanding the intent behind the command
3. **Action Mapping**: Converting understood intents to robot actions
4. **Execution Feedback**: Providing status updates to the user

## Installing and Setting Up OpenAI Whisper

### Prerequisites

Before implementing voice-to-action systems, ensure you have the following:

- Python 3.11 or higher
- ROS 2 Humble Hawksbill
- Audio input device (microphone)
- Access to OpenAI Whisper models

### Installation

```bash
# Install Whisper using pip
pip install openai-whisper

# If you encounter issues with PyTorch dependencies
pip install torch torchvision torchaudio

# For faster processing with GPU support
pip install openai-whisper[cuda]
```

### Model Selection

Whisper provides multiple model sizes optimized for different use cases:

- **tiny**: Fastest, least accurate (75M parameters)
- **base**: Good balance of speed and accuracy (145M parameters)
- **small**: Better accuracy (440M parameters)
- **medium**: High accuracy (769M parameters)
- **large**: Highest accuracy, slowest (1550M parameters)

For robotics applications, `small` or `medium` models typically provide the best balance of accuracy and processing time.

## Whisper Speech Recognition Configuration

### Basic Usage

```python
import whisper

# Load model
model = whisper.load_model("small")

# Transcribe audio file
result = model.transcribe("command.wav")
print(result["text"])
```

### Advanced Configuration

For robotics applications, you'll want to configure Whisper with specific parameters:

```python
import whisper

model = whisper.load_model("small")

# Advanced transcription with specific settings
result = model.transcribe(
    "command.wav",
    language="en",                    # Specify language for better accuracy
    temperature=0.0,                  # Deterministic output
    compression_ratio_threshold=2.4,  # Filter out low-quality transcriptions
    logprob_threshold=-1.0,          # Filter out low-confidence transcriptions
    no_speech_threshold=0.6,         # Threshold for detecting silence
)
```

### Real-time Audio Processing

For real-time voice commands, you'll need to capture audio and process it in chunks:

```python
import pyaudio
import numpy as np
import whisper
from scipy.io.wavfile import write

class VoiceCommandProcessor:
    def __init__(self, model_size="small"):
        self.model = whisper.load_model(model_size)
        self.sample_rate = 16000
        self.chunk_size = 1024

    def record_audio(self, duration=3):
        """Record audio for specified duration"""
        p = pyaudio.PyAudio()

        stream = p.open(
            format=pyaudio.paInt16,
            channels=1,
            rate=self.sample_rate,
            input=True,
            frames_per_buffer=self.chunk_size
        )

        frames = []
        for _ in range(0, int(self.sample_rate / self.chunk_size * duration)):
            data = stream.read(self.chunk_size)
            frames.append(data)

        stream.stop_stream()
        stream.close()
        p.terminate()

        # Save to temporary file
        audio_data = b''.join(frames)
        audio_np = np.frombuffer(audio_data, dtype=np.int16)
        write("temp_command.wav", self.sample_rate, audio_np)

        return "temp_command.wav"

    def process_voice_command(self, audio_file):
        """Process voice command and return transcribed text"""
        result = self.model.transcribe(
            audio_file,
            language="en",
            temperature=0.0,
            compression_ratio_threshold=2.4,
            logprob_threshold=-1.0,
            no_speech_threshold=0.6
        )

        return {
            "text": result["text"],
            "confidence": self.calculate_confidence(result),
            "language": result["language"]
        }

    def calculate_confidence(self, result):
        """Calculate confidence score based on transcription quality"""
        if "avg_logprob" in result:
            # Convert log probability to confidence (higher is better)
            return max(0, min(1, (result["avg_logprob"] + 5) / 10))
        return 0.5  # Default confidence if not available
```

## Natural Language Processing and Intent Parsing

### Intent Recognition

Once speech is converted to text, the next step is to understand the intent behind the command:

```python
import re
from enum import Enum

class RobotAction(Enum):
    MOVE_FORWARD = "move_forward"
    MOVE_BACKWARD = "move_backward"
    TURN_LEFT = "turn_left"
    TURN_RIGHT = "turn_right"
    STOP = "stop"
    GRASP_OBJECT = "grasp_object"
    NAVIGATE_TO = "navigate_to"

class IntentParser:
    def __init__(self):
        self.action_patterns = {
            RobotAction.MOVE_FORWARD: [
                r"move forward",
                r"go forward",
                r"move ahead",
                r"forward",
                r"straight"
            ],
            RobotAction.MOVE_BACKWARD: [
                r"move backward",
                r"go backward",
                r"move back",
                r"backward",
                r"back"
            ],
            RobotAction.TURN_LEFT: [
                r"turn left",
                r"turn to the left",
                r"left",
                r"turn counterclockwise"
            ],
            RobotAction.TURN_RIGHT: [
                r"turn right",
                r"turn to the right",
                r"right",
                r"turn clockwise"
            ],
            RobotAction.STOP: [
                r"stop",
                r"halt",
                r"freeze",
                r"pause"
            ],
            RobotAction.NAVIGATE_TO: [
                r"go to the (.+)",
                r"navigate to (.+)",
                r"move to (.+)",
                r"head to (.+)"
            ],
            RobotAction.GRASP_OBJECT: [
                r"pick up the (.+)",
                r"grasp the (.+)",
                r"take the (.+)",
                r"grab the (.+)"
            ]
        }

    def parse_intent(self, text):
        """Parse intent from text command"""
        text_lower = text.lower().strip()

        for action, patterns in self.action_patterns.items():
            for pattern in patterns:
                match = re.search(pattern, text_lower)
                if match:
                    # Extract any captured groups (object names, locations, etc.)
                    parameters = match.groups() if match.groups() else []
                    return {
                        "action": action,
                        "parameters": parameters,
                        "confidence": 0.9 if action != RobotAction.NAVIGATE_TO else 0.8
                    }

        # If no pattern matches, return unknown intent
        return {
            "action": None,
            "parameters": [],
            "confidence": 0.0,
            "original_text": text
        }
```

### Parameter Extraction

For commands that include specific parameters (like distances, object names, or locations), extract these values:

```python
import re

class ParameterExtractor:
    def __init__(self):
        self.distance_patterns = [
            r"(\d+(?:\.\d+)?)\s*meter",   # "1.5 meter", "2 meters"
            r"(\d+(?:\.\d+)?)\s*m",       # "1.5m", "2m"
            r"(\d+(?:\.\d+)?)\s*metre",   # "1.5 metre"
        ]

        self.angle_patterns = [
            r"(\d+)\s*degree",            # "90 degree", "45 degrees"
            r"(\d+)\s*deg",              # "90deg"
        ]

    def extract_distance(self, text):
        """Extract distance value from text"""
        for pattern in self.distance_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                try:
                    return float(match.group(1))
                except ValueError:
                    continue
        return None

    def extract_angle(self, text):
        """Extract angle value from text"""
        for pattern in self.angle_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                try:
                    return float(match.group(1))
                except ValueError:
                    continue
        return None

    def extract_object_name(self, text):
        """Extract object name from grasp commands"""
        # Look for object names after common grasp verbs
        patterns = [
            r"pick up the (\w+)",
            r"grasp the (\w+)",
            r"take the (\w+)",
            r"grab the (\w+)"
        ]

        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(1)

        return None
```

## Voice-to-Action Mapping Workflow

### Complete Voice Processing Pipeline

Here's how to combine all components into a complete voice-to-action pipeline:

```python
import rospy
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from move_base_msgs.msg import MoveBaseAction, MoveBaseGoal
import actionlib

class VoiceToActionPipeline:
    def __init__(self):
        rospy.init_node('voice_to_action')

        # Initialize components
        self.voice_processor = VoiceCommandProcessor("small")
        self.intent_parser = IntentParser()
        self.param_extractor = ParameterExtractor()

        # ROS publishers and clients
        self.cmd_vel_pub = rospy.Publisher('/cmd_vel', Twist, queue_size=10)
        self.action_client = actionlib.SimpleActionClient('move_base', MoveBaseAction)

        # Feedback publisher
        self.feedback_pub = rospy.Publisher('/voice_feedback', String, queue_size=10)

        rospy.loginfo("Voice-to-Action pipeline initialized")

    def process_voice_command(self):
        """Complete workflow: capture voice -> process -> execute action"""
        try:
            # 1. Capture audio
            audio_file = self.voice_processor.record_audio(duration=5)

            # 2. Transcribe speech
            transcription = self.voice_processor.process_voice_command(audio_file)
            text = transcription["text"]
            confidence = transcription["confidence"]

            # Check confidence threshold
            if confidence < 0.7:
                self.publish_feedback(f"Low confidence transcription: {text} (confidence: {confidence:.2f})")
                return False

            self.publish_feedback(f"Heard: {text} (confidence: {confidence:.2f})")

            # 3. Parse intent
            intent_result = self.intent_parser.parse_intent(text)
            action = intent_result["action"]
            parameters = intent_result["parameters"]
            intent_confidence = intent_result["confidence"]

            if action is None:
                self.publish_feedback(f"Unknown command: {text}")
                return False

            # 4. Extract parameters
            distance = self.param_extractor.extract_distance(text)
            angle = self.param_extractor.extract_angle(text)
            obj_name = self.param_extractor.extract_object_name(text)

            # 5. Execute action
            success = self.execute_action(action, parameters, distance, angle, obj_name)

            if success:
                self.publish_feedback(f"Executed: {action.value}")
            else:
                self.publish_feedback(f"Failed to execute: {action.value}")

            return success

        except Exception as e:
            rospy.logerr(f"Error in voice processing: {str(e)}")
            self.publish_feedback(f"Processing error: {str(e)}")
            return False

    def execute_action(self, action, parameters, distance=None, angle=None, obj_name=None):
        """Execute the parsed action"""
        if action == RobotAction.MOVE_FORWARD:
            return self.move_forward(distance or 1.0)  # Default 1 meter
        elif action == RobotAction.MOVE_BACKWARD:
            return self.move_backward(distance or 1.0)
        elif action == RobotAction.TURN_LEFT:
            return self.turn_left(angle or 90.0)  # Default 90 degrees
        elif action == RobotAction.TURN_RIGHT:
            return self.turn_right(angle or 90.0)
        elif action == RobotAction.STOP:
            return self.stop_robot()
        elif action == RobotAction.NAVIGATE_TO:
            if parameters:
                return self.navigate_to_location(parameters[0])
        elif action == RobotAction.GRASP_OBJECT:
            if parameters:
                return self.grasp_object(parameters[0])

        return False

    def move_forward(self, distance):
        """Move robot forward by specified distance"""
        # Create velocity command
        cmd = Twist()
        cmd.linear.x = 0.5  # 0.5 m/s
        cmd.angular.z = 0.0

        # Calculate time needed (time = distance / velocity)
        duration = distance / 0.5

        start_time = rospy.Time.now()
        while (rospy.Time.now() - start_time).to_sec() < duration and not rospy.is_shutdown():
            self.cmd_vel_pub.publish(cmd)
            rospy.sleep(0.1)

        # Stop robot
        self.stop_robot()
        return True

    def move_backward(self, distance):
        """Move robot backward by specified distance"""
        cmd = Twist()
        cmd.linear.x = -0.5  # -0.5 m/s
        cmd.angular.z = 0.0

        duration = distance / 0.5
        start_time = rospy.Time.now()
        while (rospy.Time.now() - start_time).to_sec() < duration and not rospy.is_shutdown():
            self.cmd_vel_pub.publish(cmd)
            rospy.sleep(0.1)

        self.stop_robot()
        return True

    def turn_left(self, angle):
        """Turn robot left by specified angle in degrees"""
        cmd = Twist()
        cmd.linear.x = 0.0
        cmd.angular.z = 0.5  # 0.5 rad/s

        # Convert angle to radians and calculate time
        angle_rad = angle * 3.14159 / 180.0
        duration = angle_rad / 0.5

        start_time = rospy.Time.now()
        while (rospy.Time.now() - start_time).to_sec() < duration and not rospy.is_shutdown():
            self.cmd_vel_pub.publish(cmd)
            rospy.sleep(0.1)

        self.stop_robot()
        return True

    def turn_right(self, angle):
        """Turn robot right by specified angle in degrees"""
        cmd = Twist()
        cmd.linear.x = 0.0
        cmd.angular.z = -0.5  # -0.5 rad/s

        angle_rad = angle * 3.14159 / 180.0
        duration = angle_rad / 0.5

        start_time = rospy.Time.now()
        while (rospy.Time.now() - start_time).to_sec() < duration and not rospy.is_shutdown():
            self.cmd_vel_pub.publish(cmd)
            rospy.sleep(0.1)

        self.stop_robot()
        return True

    def stop_robot(self):
        """Stop all robot movement"""
        cmd = Twist()
        cmd.linear.x = 0.0
        cmd.angular.z = 0.0
        self.cmd_vel_pub.publish(cmd)
        return True

    def publish_feedback(self, message):
        """Publish feedback message"""
        self.feedback_pub.publish(String(data=message))
```

## Error Handling and Confidence Scoring

### Confidence-Based Validation

Implement confidence thresholds to ensure reliable command execution:

```python
class ConfidenceValidator:
    def __init__(self, transcription_threshold=0.7, intent_threshold=0.8):
        self.transcription_threshold = transcription_threshold
        self.intent_threshold = intent_threshold

    def validate_command(self, transcription_result, intent_result):
        """Validate command based on confidence scores"""
        transcription_conf = transcription_result.get("confidence", 0.0)
        intent_conf = intent_result.get("confidence", 0.0)

        transcription_valid = transcription_conf >= self.transcription_threshold
        intent_valid = intent_conf >= self.intent_threshold

        return {
            "is_valid": transcription_valid and intent_valid,
            "transcription_confidence": transcription_conf,
            "intent_confidence": intent_conf,
            "transcription_valid": transcription_valid,
            "intent_valid": intent_valid,
            "message": self.generate_validation_message(
                transcription_valid, intent_valid,
                transcription_conf, intent_conf
            )
        }

    def generate_validation_message(self, trans_valid, intent_valid, trans_conf, intent_conf):
        """Generate validation message based on confidence scores"""
        messages = []

        if not trans_valid:
            messages.append(f"Low transcription confidence: {trans_conf:.2f}")
        if not intent_valid:
            messages.append(f"Low intent confidence: {intent_conf:.2f}")

        if not messages:
            return "Command validated successfully"
        else:
            return f"Validation issues: {'; '.join(messages)}"
```

### Error Recovery Strategies

Implement strategies to handle various error conditions:

```python
class VoiceCommandRecovery:
    def __init__(self):
        self.retry_count = 0
        self.max_retries = 3

    def handle_transcription_error(self, original_command):
        """Handle errors in speech transcription"""
        if self.retry_count < self.max_retries:
            self.retry_count += 1
            rospy.loginfo(f"Retrying transcription... ({self.retry_count}/{self.max_retries})")
            return True  # Indicate to retry
        else:
            rospy.logwarn("Max retries reached for transcription")
            self.retry_count = 0
            return False  # Give up

    def handle_intent_error(self, text_command):
        """Handle errors in intent parsing"""
        # Try alternative parsing strategies
        alternative_intents = self.get_alternative_intents(text_command)

        if alternative_intents:
            rospy.loginfo(f"Found alternative intents: {alternative_intents}")
            return alternative_intents[0]  # Return first alternative

        return None

    def get_alternative_intents(self, text):
        """Get alternative interpretations of a command"""
        # This could implement fuzzy matching or synonyms
        alternatives = []

        # Example: if "move foward" was heard instead of "forward"
        if "foward" in text.lower():
            corrected = text.lower().replace("foward", "forward")
            intent_result = IntentParser().parse_intent(corrected)
            if intent_result["action"] is not None:
                alternatives.append(intent_result)

        return alternatives
```

## Voice Command Validation and Filtering

### Command Filtering

Implement filtering to prevent execution of unsafe or invalid commands:

```python
class CommandFilter:
    def __init__(self):
        # Define dangerous or invalid commands
        self.dangerous_commands = [
            "self destruct",
            "shutdown system",
            "stop all processes",
            "emergency stop all"
        ]

        # Define restricted movement areas (example coordinates)
        self.restricted_areas = [
            # Format: (min_x, max_x, min_y, max_y)
            (-1.0, 1.0, -1.0, 1.0),  # Center area restriction
        ]

    def is_command_safe(self, command_text, action, parameters):
        """Check if command is safe to execute"""
        # Check for dangerous commands
        for dangerous_cmd in self.dangerous_commands:
            if dangerous_cmd.lower() in command_text.lower():
                return False, f"Dangerous command detected: {dangerous_cmd}"

        # Check for navigation to restricted areas
        if action == RobotAction.NAVIGATE_TO:
            if self.is_destination_restricted(parameters[0] if parameters else ""):
                return False, f"Destination in restricted area: {parameters[0] if parameters else ''}"

        # Check for excessive movement parameters
        if action in [RobotAction.MOVE_FORWARD, RobotAction.MOVE_BACKWARD]:
            if parameters and len(parameters) > 0:
                try:
                    distance = float(parameters[0])
                    if distance > 10.0:  # Maximum 10 meters
                        return False, f"Movement distance too large: {distance}m"
                except ValueError:
                    pass  # If parameter isn't a number, skip validation

        return True, "Command is safe"

    def is_destination_restricted(self, location_name):
        """Check if destination is in restricted area"""
        # In a real system, this would check against known coordinates
        # For now, just check against common restricted location names
        restricted_names = ["server room", "emergency exit", "restricted area"]
        return any(name in location_name.lower() for name in restricted_names)
```

## Performance Optimization

### Optimizing Whisper Processing

For real-time applications, optimize Whisper processing:

```python
import threading
import queue
from collections import deque

class OptimizedVoiceProcessor:
    def __init__(self, model_size="small"):
        self.model = whisper.load_model(model_size)
        self.audio_queue = queue.Queue()
        self.result_queue = queue.Queue()
        self.is_running = False
        self.processing_thread = None

        # Keep last N results for context
        self.context_history = deque(maxlen=5)

    def start_processing_thread(self):
        """Start background processing thread"""
        self.is_running = True
        self.processing_thread = threading.Thread(target=self._processing_loop)
        self.processing_thread.daemon = True
        self.processing_thread.start()

    def _processing_loop(self):
        """Background processing loop"""
        while self.is_running:
            try:
                audio_file = self.audio_queue.get(timeout=1.0)
                result = self.model.transcribe(audio_file, language="en")
                self.result_queue.put(result)
            except queue.Empty:
                continue
            except Exception as e:
                rospy.logerr(f"Processing error: {str(e)}")

    def process_audio_async(self, audio_file):
        """Process audio asynchronously"""
        self.audio_queue.put(audio_file)

    def get_result(self, timeout=5.0):
        """Get result with timeout"""
        try:
            return self.result_queue.get(timeout=timeout)
        except queue.Empty:
            return None

    def stop_processing(self):
        """Stop the processing thread"""
        self.is_running = False
        if self.processing_thread:
            self.processing_thread.join()
```

## Voice-to-Action Exercises and Validation Methods

### Exercise 1: Basic Voice Command Processing

Implement a simple voice command system that can handle basic movement commands:

1. Create a ROS node that listens for voice commands
2. Process commands like "move forward", "turn left", "stop"
3. Execute corresponding robot movements
4. Provide audio feedback confirming command execution

### Exercise 2: Confidence-Based Validation

Enhance the voice processing system with confidence scoring:

1. Implement confidence thresholds for transcription and intent recognition
2. Only execute commands that meet the confidence thresholds
3. Provide feedback when commands don't meet the thresholds
4. Implement retry logic for low-confidence commands

### Exercise 3: Advanced Parameter Extraction

Extend the system to handle commands with parameters:

1. Handle commands like "move forward 2 meters"
2. Extract numerical values from commands
3. Use extracted values to control movement distances
4. Implement validation for parameter ranges

## Troubleshooting and Best Practices

### Common Issues and Solutions

1. **Poor Audio Quality**:
   - Use noise-cancelling microphones
   - Implement audio preprocessing (noise reduction)
   - Adjust Whisper's temperature and threshold parameters

2. **High Latency**:
   - Use smaller Whisper models for faster processing
   - Implement asynchronous processing
   - Use GPU acceleration when available

3. **Incorrect Intent Recognition**:
   - Expand pattern matching rules
   - Implement fuzzy string matching
   - Add context awareness to intent parsing

4. **Robotic Safety**:
   - Implement command filtering
   - Add safety checks before executing movements
   - Include emergency stop capabilities

### Best Practices

1. **Start Simple**: Begin with basic commands before adding complexity
2. **Validate Inputs**: Always validate transcription and intent confidence
3. **Provide Feedback**: Give users clear feedback about command status
4. **Handle Errors Gracefully**: Implement robust error handling and recovery
5. **Consider Context**: Use conversation history to improve understanding
6. **Test Thoroughly**: Test with various accents, background noise, and speaking styles

## Summary

In this chapter, you've learned to implement voice-to-action systems using OpenAI Whisper. You've covered:

- Setting up and configuring Whisper for robotics applications
- Building speech recognition pipelines with confidence scoring
- Parsing natural language commands and mapping them to robot actions
- Implementing error handling and safety measures
- Optimizing performance for real-time applications

## Next Steps

Continue to [Vision-Language-Action pipelines](./vision-language-action.md) to learn how to combine visual perception with language understanding for more sophisticated robotic behaviors.
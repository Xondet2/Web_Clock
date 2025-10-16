"""
Clock API using FastAPI and Doubly Circular Linked List
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import pytz
from typing import Optional

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Node:
    """Node for doubly circular linked list"""
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

class DoublyCircularList:
    """Doubly Circular Linked List for clock representation"""
    def __init__(self):
        self.head = None
        self.size = 0
    
    def append(self, data):
        new_node = Node(data)
        
        if not self.head:
            self.head = new_node
            new_node.next = new_node
            new_node.prev = new_node
        else:
            last = self.head.prev
            last.next = new_node
            new_node.prev = last
            new_node.next = self.head
            self.head.prev = new_node
        
        self.size += 1
    
    def get_at_index(self, index):
        if not self.head or index < 0:
            return None
        
        # Handle circular indexing
        index = index % self.size if self.size > 0 else 0
        
        current = self.head
        for _ in range(index):
            current = current.next
        
        return current.data
    
    def traverse_forward(self):
        if not self.head:
            return []
        
        result = []
        current = self.head
        for _ in range(self.size):
            result.append(current.data)
            current = current.next
        
        return result

# Initialize clock components using doubly circular lists
hours_list = DoublyCircularList()
minutes_list = DoublyCircularList()
seconds_list = DoublyCircularList()

# Populate hours (1-12)
for hour in range(1, 13):
    hours_list.append(hour)

# Populate minutes and seconds (0-59)
for i in range(60):
    minutes_list.append(i)
    seconds_list.append(i)

# Store alarms
alarms = []

@app.get("/")
def read_root():
    return {"message": "Clock API with Doubly Circular Linked List"}

@app.get("/api/time")
def get_current_time(timezone: Optional[str] = "UTC"):
    """Get current time using doubly circular list structure"""
    try:
        tz = pytz.timezone(timezone)
        now = datetime.now(tz)
        
        # Get time components
        hour_24 = now.hour
        hour_12 = hour_24 % 12
        if hour_12 == 0:
            hour_12 = 12
        
        minute = now.minute
        second = now.second
        
        # Use circular list to get values (demonstrating the data structure)
        hour_from_list = hours_list.get_at_index(hour_12 - 1)
        minute_from_list = minutes_list.get_at_index(minute)
        second_from_list = seconds_list.get_at_index(second)
        
        return {
            "hour": hour_from_list,
            "minute": minute_from_list,
            "second": second_from_list,
            "hour24": hour_24,
            "period": "AM" if hour_24 < 12 else "PM",
            "timezone": timezone,
            "timestamp": now.isoformat()
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/timezones")
def get_timezones():
    """Get list of common timezones"""
    common_timezones = [
        "UTC",
        "America/New_York",
        "America/Chicago",
        "America/Denver",
        "America/Los_Angeles",
        "America/Bogota",
        "America/Mexico_City",
        "Europe/London",
        "Europe/Paris",
        "Asia/Tokyo",
        "Asia/Shanghai",
        "Australia/Sydney"
    ]
    return {"timezones": common_timezones}

@app.post("/api/alarms")
def create_alarm(hour: int, minute: int, label: str = "Alarm"):
    """Create a new alarm"""
    alarm = {
        "id": len(alarms) + 1,
        "hour": hour,
        "minute": minute,
        "label": label,
        "enabled": True
    }
    alarms.append(alarm)
    return alarm

@app.get("/api/alarms")
def get_alarms():
    """Get all alarms"""
    return {"alarms": alarms}

@app.delete("/api/alarms/{alarm_id}")
def delete_alarm(alarm_id: int):
    """Delete an alarm"""
    global alarms
    alarms = [a for a in alarms if a["id"] != alarm_id]
    return {"success": True}

@app.get("/api/clock-structure")
def get_clock_structure():
    """Get the doubly circular list structure (for educational purposes)"""
    return {
        "hours": hours_list.traverse_forward(),
        "minutes_sample": minutes_list.traverse_forward()[:12],
        "seconds_sample": seconds_list.traverse_forward()[:12],
        "structure": "Doubly Circular Linked List",
        "description": "Each component (hours, minutes, seconds) is stored in a doubly circular linked list"
    }

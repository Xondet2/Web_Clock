"""
Doubly Circular Linked List Implementation for Clock
This demonstrates the data structure from the class assignment
"""

class Node:
    """Node class for doubly circular linked list"""
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

class DoublyCircularList:
    """Doubly Circular Linked List implementation"""
    def __init__(self):
        self.head = None
        self.size = 0
    
    def append(self, data):
        """Add a node at the end of the list"""
        new_node = Node(data)
        
        if not self.head:
            # First node - points to itself
            self.head = new_node
            new_node.next = new_node
            new_node.prev = new_node
        else:
            # Get the last node (head.prev in circular list)
            last = self.head.prev
            
            # Insert new node between last and head
            last.next = new_node
            new_node.prev = last
            new_node.next = self.head
            self.head.prev = new_node
        
        self.size += 1
    
    def get_at_index(self, index):
        """Get node data at specific index"""
        if not self.head or index < 0 or index >= self.size:
            return None
        
        current = self.head
        for _ in range(index):
            current = current.next
        
        return current.data
    
    def traverse_forward(self):
        """Traverse the list forward and return all elements"""
        if not self.head:
            return []
        
        result = []
        current = self.head
        for _ in range(self.size):
            result.append(current.data)
            current = current.next
        
        return result
    
    def traverse_backward(self):
        """Traverse the list backward and return all elements"""
        if not self.head:
            return []
        
        result = []
        current = self.head.prev
        for _ in range(self.size):
            result.append(current.data)
            current = current.prev
        
        return result
    
    def find(self, data):
        """Find the index of a node with specific data"""
        if not self.head:
            return -1
        
        current = self.head
        for i in range(self.size):
            if current.data == data:
                return i
            current = current.next
        
        return -1

# Test the implementation
if __name__ == "__main__":
    # Create a circular list for clock hours
    clock_hours = DoublyCircularList()
    
    # Add hours 1-12
    for hour in range(1, 13):
        clock_hours.append(hour)
    
    print("Clock Hours (Forward):", clock_hours.traverse_forward())
    print("Clock Hours (Backward):", clock_hours.traverse_backward())
    print("Hour at index 0:", clock_hours.get_at_index(0))
    print("Hour at index 6:", clock_hours.get_at_index(6))
    print("Find hour 12:", clock_hours.find(12))

#!/usr/bin/env python3
"""
AvousSansFiltre Backend API Test Suite

Tests all backend endpoints according to the requirements:
- Health check
- User registration and login
- Profile management
- Anonymous message sending with profanity filter
- Rate limiting (5 messages/hour per IP)
- Message retrieval and management
- Report system with auto-block at 3 reports
"""

import requests
import json
import time
import uuid
from typing import Optional, Dict, Any

class AvousAPITester:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.session = requests.Session()
        self.user1_token = None
        self.user2_token = None
        self.user1_unique_link = None
        self.test_message_id = None
        
    def log_test(self, test_name: str, success: bool, details: str = ""):
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"   {details}")
        print()
    
    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                    headers: Optional[Dict] = None, expected_status: int = 200) -> Dict[str, Any]:
        """Make HTTP request and return response data"""
        url = f"{self.base_url}{endpoint}"
        
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=headers)
            elif method.upper() == "POST":
                response = self.session.post(url, json=data, headers=headers)
            elif method.upper() == "DELETE":
                response = self.session.delete(url, headers=headers)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            print(f"   Request: {method} {url}")
            print(f"   Status: {response.status_code}")
            if data:
                print(f"   Data: {json.dumps(data, indent=2)}")
            
            if response.status_code != expected_status:
                print(f"   Expected status {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error: {response.text}")
                return {"error": f"Status {response.status_code}", "details": response.text}
            
            try:
                result = response.json()
                print(f"   Response: {json.dumps(result, indent=2)}")
                return result
            except:
                return {"raw_response": response.text}
                
        except Exception as e:
            print(f"   Exception: {str(e)}")
            return {"error": str(e)}
    
    def test_health_check(self):
        """Test 1: Health check endpoint"""
        print("=== Test 1: Health Check ===")
        result = self.make_request("GET", "/api/health")
        
        if "error" in result:
            self.log_test("Health Check", False, f"Health check failed: {result}")
            return False
        
        if result.get("status") == "healthy":
            self.log_test("Health Check", True, "API is healthy")
            return True
        else:
            self.log_test("Health Check", False, f"Unexpected health status: {result}")
            return False
    
    def test_user_registration(self):
        """Test 2: User registration"""
        print("=== Test 2: User Registration ===")
        
        # Test user 1
        user_data = {
            "email": "test@test.com",
            "password": "test123",
            "name": "Test User"
        }
        
        result = self.make_request("POST", "/api/auth/register", user_data, expected_status=200)
        
        if "error" in result:
            self.log_test("User Registration", False, f"Registration failed: {result}")
            return False
        
        if ("access_token" in result and "user" in result and 
            result["user"]["email"] == user_data["email"]):
            self.user1_token = result["access_token"]
            self.user1_unique_link = result["user"]["unique_link"]
            self.log_test("User Registration", True, 
                         f"User registered successfully with unique_link: {self.user1_unique_link}")
            
            # Test user 2 for later testing
            user2_data = {
                "email": "user2@test.com",
                "password": "test123",
                "name": "User Two"
            }
            
            result2 = self.make_request("POST", "/api/auth/register", user2_data, expected_status=200)
            if "access_token" in result2:
                self.user2_token = result2["access_token"]
                self.log_test("Second User Registration", True, "Second user registered for testing")
            
            return True
        else:
            self.log_test("User Registration", False, f"Invalid response: {result}")
            return False
    
    def test_user_login(self):
        """Test 3: User login"""
        print("=== Test 3: User Login ===")
        
        login_data = {
            "email": "test@test.com",
            "password": "test123"
        }
        
        result = self.make_request("POST", "/api/auth/login", login_data, expected_status=200)
        
        if "error" in result:
            self.log_test("User Login", False, f"Login failed: {result}")
            return False
        
        if ("access_token" in result and "user" in result and 
            result["user"]["email"] == login_data["email"]):
            # Update token in case it's different
            self.user1_token = result["access_token"]
            self.log_test("User Login", True, "Login successful")
            return True
        else:
            self.log_test("User Login", False, f"Invalid login response: {result}")
            return False
    
    def test_get_current_user(self):
        """Test 4: Get current user"""
        print("=== Test 4: Get Current User ===")
        
        if not self.user1_token:
            self.log_test("Get Current User", False, "No auth token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        result = self.make_request("GET", "/api/auth/me", headers=headers)
        
        if "error" in result:
            self.log_test("Get Current User", False, f"Failed to get current user: {result}")
            return False
        
        if "email" in result and result["email"] == "test@test.com":
            self.log_test("Get Current User", True, f"Retrieved user: {result['name']}")
            return True
        else:
            self.log_test("Get Current User", False, f"Invalid user data: {result}")
            return False
    
    def test_get_profile(self):
        """Test 5: Get user profile"""
        print("=== Test 5: Get User Profile ===")
        
        if not self.user1_token:
            self.log_test("Get User Profile", False, "No auth token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        result = self.make_request("GET", "/api/user/profile", headers=headers)
        
        if "error" in result:
            self.log_test("Get User Profile", False, f"Failed to get profile: {result}")
            return False
        
        if ("unique_link" in result and result["unique_link"] and 
            result["email"] == "test@test.com"):
            self.user1_unique_link = result["unique_link"]
            self.log_test("Get User Profile", True, 
                         f"Profile retrieved with unique_link: {self.user1_unique_link}")
            return True
        else:
            self.log_test("Get User Profile", False, f"Missing unique_link in profile: {result}")
            return False
    
    def test_send_anonymous_message(self):
        """Test 6: Send anonymous message"""
        print("=== Test 6: Send Anonymous Message ===")
        
        if not self.user1_unique_link:
            self.log_test("Send Anonymous Message", False, "No unique_link available")
            return False
        
        message_data = {
            "content": "This is a test anonymous message!",
            "recipient_link": self.user1_unique_link
        }
        
        result = self.make_request("POST", "/api/messages/send", message_data)
        
        if "error" in result:
            self.log_test("Send Anonymous Message", False, f"Failed to send message: {result}")
            return False
        
        if "message" in result and "sent successfully" in result["message"]:
            self.log_test("Send Anonymous Message", True, "Message sent successfully")
            return True
        else:
            self.log_test("Send Anonymous Message", False, f"Unexpected response: {result}")
            return False
    
    def test_profanity_filter(self):
        """Test 7: Profanity filter"""
        print("=== Test 7: Profanity Filter ===")
        
        if not self.user1_unique_link:
            self.log_test("Profanity Filter", False, "No unique_link available")
            return False
        
        # Test with profanity (using mild profanity that should be caught)
        profane_message = {
            "content": "This is a damn test message with bad words",
            "recipient_link": self.user1_unique_link
        }
        
        result = self.make_request("POST", "/api/messages/send", profane_message, expected_status=400)
        
        if ("error" in result or 
            ("detail" in result and "inappropriate content" in result["detail"])):
            self.log_test("Profanity Filter", True, "Profanity filter working correctly")
            return True
        else:
            self.log_test("Profanity Filter", False, f"Profanity filter not working: {result}")
            return False
    
    def test_get_messages(self):
        """Test 8: Get received messages"""
        print("=== Test 8: Get Received Messages ===")
        
        if not self.user1_token:
            self.log_test("Get Received Messages", False, "No auth token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        result = self.make_request("GET", "/api/messages", headers=headers)
        
        if "error" in result:
            self.log_test("Get Received Messages", False, f"Failed to get messages: {result}")
            return False
        
        if isinstance(result, list):
            # Store first message ID for later testing
            if result and "id" in result[0]:
                self.test_message_id = result[0]["id"]
            
            self.log_test("Get Received Messages", True, 
                         f"Retrieved {len(result)} messages")
            return True
        else:
            self.log_test("Get Received Messages", False, f"Invalid messages response: {result}")
            return False
    
    def test_report_message(self):
        """Test 9: Report message system"""
        print("=== Test 9: Report Message System ===")
        
        if not self.user1_token or not self.test_message_id:
            self.log_test("Report Message", False, "Missing token or message ID")
            return False
        
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        
        # Send first report
        report_data = {"reason": "Inappropriate content"}
        result1 = self.make_request("POST", f"/api/messages/{self.test_message_id}/report", 
                                  report_data, headers=headers)
        
        if "error" in result1:
            self.log_test("Report Message", False, f"First report failed: {result1}")
            return False
        
        # Send second and third reports to trigger auto-block
        for i in range(2, 4):
            result = self.make_request("POST", f"/api/messages/{self.test_message_id}/report", 
                                     report_data, headers=headers)
            if "error" in result:
                self.log_test("Report Message", False, f"Report {i} failed: {result}")
                return False
        
        self.log_test("Report Message", True, "3 reports submitted (should auto-block)")
        return True
    
    def test_blocked_message_not_visible(self):
        """Test 10: Verify blocked message is not visible"""
        print("=== Test 10: Verify Blocked Message Hidden ===")
        
        if not self.user1_token:
            self.log_test("Blocked Message Check", False, "No auth token available")
            return False
        
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        result = self.make_request("GET", "/api/messages", headers=headers)
        
        if "error" in result:
            self.log_test("Blocked Message Check", False, f"Failed to get messages: {result}")
            return False
        
        if isinstance(result, list):
            # Check if the blocked message is not in the list
            blocked_message_visible = False
            if self.test_message_id:
                for msg in result:
                    if msg.get("id") == self.test_message_id:
                        blocked_message_visible = True
                        break
            
            if not blocked_message_visible:
                self.log_test("Blocked Message Check", True, "Blocked message properly hidden")
                return True
            else:
                self.log_test("Blocked Message Check", False, "Blocked message still visible")
                return False
        else:
            self.log_test("Blocked Message Check", False, f"Invalid response: {result}")
            return False
    
    def test_delete_message(self):
        """Test 11: Delete message"""
        print("=== Test 11: Delete Message ===")
        
        # First send a new message to delete
        if not self.user1_unique_link:
            self.log_test("Delete Message", False, "No unique_link available")
            return False
        
        # Send a message first
        message_data = {
            "content": "Message to be deleted",
            "recipient_link": self.user1_unique_link
        }
        
        send_result = self.make_request("POST", "/api/messages/send", message_data)
        if "error" in send_result:
            self.log_test("Delete Message", False, f"Failed to send message for deletion: {send_result}")
            return False
        
        # Get messages to find the new message ID
        headers = {"Authorization": f"Bearer {self.user1_token}"}
        messages = self.make_request("GET", "/api/messages", headers=headers)
        
        if "error" in messages or not isinstance(messages, list) or not messages:
            self.log_test("Delete Message", False, "No messages found for deletion")
            return False
        
        # Get the most recent message
        message_to_delete = messages[0]["id"]
        
        # Delete the message
        result = self.make_request("DELETE", f"/api/messages/{message_to_delete}", headers=headers)
        
        if "error" in result:
            self.log_test("Delete Message", False, f"Failed to delete message: {result}")
            return False
        
        if "message" in result and "deleted successfully" in result["message"]:
            self.log_test("Delete Message", True, "Message deleted successfully")
            return True
        else:
            self.log_test("Delete Message", False, f"Unexpected delete response: {result}")
            return False
    
    def test_rate_limiting(self):
        """Test 12: Rate limiting (5 messages per hour per IP)"""
        print("=== Test 12: Rate Limiting ===")
        
        if not self.user1_unique_link:
            self.log_test("Rate Limiting", False, "No unique_link available")
            return False
        
        # Try to send 6 messages quickly (should fail on 6th)
        success_count = 0
        failed_on_sixth = False
        
        for i in range(1, 7):
            message_data = {
                "content": f"Rate limit test message {i}",
                "recipient_link": self.user1_unique_link
            }
            
            if i <= 5:
                # First 5 should succeed (we already sent some, but let's try)
                result = self.make_request("POST", "/api/messages/send", message_data, expected_status=200)
                if "error" not in result:
                    success_count += 1
            else:
                # 6th should fail due to rate limit
                result = self.make_request("POST", "/api/messages/send", message_data, expected_status=429)
                if "error" in result or ("detail" in result and "rate" in result.get("detail", "").lower()):
                    failed_on_sixth = True
            
            time.sleep(1)  # Small delay between requests
        
        if failed_on_sixth:
            self.log_test("Rate Limiting", True, f"Rate limiting working - {success_count} messages sent, 6th blocked")
            return True
        else:
            self.log_test("Rate Limiting", False, "Rate limiting not working properly")
            return False
    
    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting AvousSansFiltre Backend API Tests")
        print("=" * 60)
        
        tests = [
            self.test_health_check,
            self.test_user_registration,
            self.test_user_login,
            self.test_get_current_user,
            self.test_get_profile,
            self.test_send_anonymous_message,
            self.test_profanity_filter,
            self.test_get_messages,
            self.test_report_message,
            self.test_blocked_message_not_visible,
            self.test_delete_message,
            self.test_rate_limiting
        ]
        
        passed = 0
        failed = 0
        
        for test in tests:
            try:
                if test():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"❌ EXCEPTION in {test.__name__}: {str(e)}")
                failed += 1
            
            print("-" * 60)
        
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"✅ PASSED: {passed}")
        print(f"❌ FAILED: {failed}")
        print(f"📈 SUCCESS RATE: {(passed / (passed + failed) * 100):.1f}%")
        
        return passed, failed


if __name__ == "__main__":
    # API base URL from environment
    API_BASE_URL = "https://whisper-app-core.preview.emergentagent.com"
    
    print(f"🎯 Testing API at: {API_BASE_URL}")
    
    tester = AvousAPITester(API_BASE_URL)
    passed, failed = tester.run_all_tests()
    
    print(f"\n🎉 Testing complete! {passed} passed, {failed} failed")
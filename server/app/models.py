# server/app/models.py

class StudentModel:
    @staticmethod
    def get_full_profile(user_id):
        """Fetches combined data from 'profiles' and 'students' tables."""
        from app import supabase  # Import here to avoid circular import error
        
        try:
            # Fetch profile (name, bio, etc.) AND student details (dept, batch)
            response = supabase.table('profiles').select('*, students(*)').eq('id', user_id).single().execute()
            return response.data
        except Exception as e:
            print(f"Error fetching profile: {e}")
            return None

    @staticmethod
    def update_profile(user_id, profile_data, student_data):
        """Updates both tables safely."""
        from app import supabase
        
        try:
            # 1. Update the Base Profile (Name, Bio, Phone, Socials)
            if profile_data:
                supabase.table('profiles').update(profile_data).eq('id', user_id).execute()

            # 2. Update the Student Specifics (CGPA, Branch, etc.)
            if student_data:
                # Check if student record exists first
                check = supabase.table('students').select('id').eq('id', user_id).execute()
                if check.data:
                    supabase.table('students').update(student_data).eq('id', user_id).execute()
                else:
                    # If it doesn't exist (rare), insert it
                    student_data['id'] = user_id
                    supabase.table('students').insert(student_data).execute()
            
            return True, "Profile updated successfully"
        except Exception as e:
            print(f"Update Error: {e}")
            return False, str(e)
        
    @staticmethod
    def get_all_students_except(user_id):
        """Fetches all profiles except the current user."""
        from app import supabase
        try:
            response = supabase.table('profiles').select('*').neq('id', user_id).execute()
            return response.data
        except Exception as e:
            print(f"Error fetching all students: {e}")
            return []

class ProjectModel:
    @staticmethod
    def get_user_projects(user_id):
        from app import supabase
        try:
            # Fetch projects for this specific user
            response = supabase.table('projects').select('*').eq('user_id', user_id).execute()
            return response.data
        except Exception as e:
            return []

    @staticmethod
    def add_project(project_data):
        from app import supabase
        try:
            # Insert new project
            response = supabase.table('projects').insert(project_data).execute()
            # Return the created project data so Frontend can display it immediately
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Project Add Error: {e}")
            return None
    
    @staticmethod
    def delete_project(project_id):
        from app import supabase
        try:
            # Delete project where id matches
            supabase.table('projects').delete().eq('id', project_id).execute()
            return True
        except Exception as e:
            print(f"Project Delete Error: {e}")
            return False


class SkillsModel:
    @staticmethod
    def get_user_skills(user_id):
        """Fetches all skills for a given user."""
        from app import supabase
        try:
            response = supabase.table('skills').select('*').eq('user_id', user_id).execute()
            return response.data
        except Exception as e:
            print(f"Error fetching skills: {e}")
            return []

    @staticmethod
    def add_skill(user_id, skill_name):
        """Adds a new skill for a user."""
        from app import supabase
        try:
            # Check if skill already exists for this user to avoid duplicates
            existing = supabase.table('skills').select('id').eq('user_id', user_id).ilike('skill_name', skill_name).execute()
            if existing.data:
                 return None, "Skill already exists"

            data = {"user_id": user_id, "skill_name": skill_name}
            response = supabase.table('skills').insert(data).execute()
            return response.data[0] if response.data else None, None
        except Exception as e:
            print(f"Error adding skill: {e}")
            return None, str(e)

    @staticmethod
    def delete_skill(skill_id):
        """Deletes a skill by its ID."""
        from app import supabase
        try:
            supabase.table('skills').delete().eq('id', skill_id).execute()
            return True
        except Exception as e:
            print(f"Error deleting skill: {e}")
            return False
        
class ConnectionModel:
    @staticmethod
    def get_sent_requests(user_id):
        """ Fetch requests I sent (using existing 'connection_requests' table) """
        from app import supabase
        try:
            # We explicitly join 'profiles' using the foreign key 'receiver_id'
            # Note: We changed table name to 'connection_requests'
            response = supabase.table('connection_requests')\
                .select('*, receiver:profiles!receiver_id(full_name, bio, avatar_url)')\
                .eq('sender_id', user_id)\
                .execute()
            return response.data
        except Exception as e:
            print(f"Error fetching sent requests: {e}")
            return []

    @staticmethod
    def get_received_requests(user_id):
        """ Fetch requests sent TO me """
        from app import supabase
        try:
            # Join 'profiles' using 'sender_id' to get the sender's name/photo
            response = supabase.table('connection_requests')\
                .select('*, sender:profiles!sender_id(full_name, bio, avatar_url)')\
                .eq('receiver_id', user_id)\
                .execute()
            return response.data
        except Exception as e:
            print(f"Error fetching received requests: {e}")
            return []

    @staticmethod
    def update_status(connection_id, new_status):
        """ Accept or Reject a request """
        from app import supabase
        try:
            # Update the status in the existing table
            response = supabase.table('connection_requests').update({'status': new_status}).eq('id', connection_id).execute()
            return True
        except Exception as e:
            print(f"Error updating connection: {e}")
            return False
        
    @staticmethod
    def send_request(sender_id, receiver_id):
        """Sends a connection request."""
        from app import supabase
        try:
            # Check if request already exists (either direction)
            existing = supabase.table('connection_requests').select('*').or_(
                f"and(sender_id.eq.{sender_id},receiver_id.eq.{receiver_id}),"
                f"and(sender_id.eq.{receiver_id},receiver_id.eq.{sender_id})"
            ).execute()
            
            if existing.data:
                return False, "Connection already exists or pending"

            data = {"sender_id": sender_id, "receiver_id": receiver_id, "status": "Pending"}
            supabase.table('connection_requests').insert(data).execute()
            return True, "Request sent"
        except Exception as e:
            print(f"Error sending request: {e}")
            return False, str(e)

    @staticmethod
    def get_all_connections_status(user_id):
        """Helper to get a dictionary of user_id -> status for the UI"""
        from app import supabase
        try:
            # Get everything where I am sender OR receiver
            response = supabase.table('connection_requests').select('*').or_(f"sender_id.eq.{user_id},receiver_id.eq.{user_id}").execute()
            
            status_map = {}
            for conn in response.data:
                # If I sent it, the other person is the receiver
                other_id = conn['receiver_id'] if conn['sender_id'] == user_id else conn['sender_id']
                status_map[other_id] = conn['status']
            return status_map
        except Exception:
            return {}
        
class ChatModel:
    @staticmethod
    def get_contacts(user_id):
        """
        Fetches people you have ACCEPTED connections with and their last message.
        """
        from app import supabase
        try:
            # 1. Get all accepted connections
            response = supabase.table('connection_requests')\
                .select('*, sender:profiles!sender_id(*), receiver:profiles!receiver_id(*)')\
                .or_(f"sender_id.eq.{user_id},receiver_id.eq.{user_id}")\
                .eq('status', 'Accepted')\
                .execute()
            
            contacts = []
            for conn in response.data:
                # Determine who the 'other' person is
                is_sender = conn['sender_id'] == user_id
                profile = conn['receiver'] if is_sender else conn['sender']
                other_id = conn['receiver_id'] if is_sender else conn['sender_id']

                # 2. Get the last message exchanged with this person
                last_msg_res = supabase.table('messages')\
                    .select('*')\
                    .or_(f"and(sender_id.eq.{user_id},receiver_id.eq.{other_id}),and(sender_id.eq.{other_id},receiver_id.eq.{user_id})")\
                    .order('created_at', desc=True)\
                    .limit(1)\
                    .execute()
                
                last_msg = last_msg_res.data[0] if last_msg_res.data else None

                contacts.append({
                    "id": other_id,
                    "name": profile.get('full_name', 'Unknown'),
                    "role": profile.get('bio', 'Student'),
                    "avatar_url": profile.get('avatar_url', ''),
                    "last_msg": last_msg['content'] if last_msg else "No messages yet",
                    "time": last_msg['created_at'] if last_msg else None,
                    "unread": 0
                })
            
            # Sort by most recent message
            contacts.sort(key=lambda x: x['time'] or '', reverse=True)
            return contacts
        except Exception as e:
            print(f"Error fetching contacts: {e}")
            return []

    @staticmethod
    def get_messages(user_id, other_id):
        """Fetches conversation history."""
        from app import supabase
        try:
            response = supabase.table('messages')\
                .select('*')\
                .or_(f"and(sender_id.eq.{user_id},receiver_id.eq.{other_id}),and(sender_id.eq.{other_id},receiver_id.eq.{user_id})")\
                .order('created_at', desc=False)\
                .execute()
            return response.data
        except Exception as e:
            print(f"Error fetching messages: {e}")
            return []

    @staticmethod
    def send_message(sender_id, receiver_id, content):
        """Sends a message."""
        from app import supabase
        try:
            # Matches your table columns: sender_id, receiver_id, content
            data = {
                "sender_id": sender_id,
                "receiver_id": receiver_id,
                "content": content
            }
            response = supabase.table('messages').insert(data).execute()
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"Error sending message: {e}")
            return None
        
class EventModel:
    @staticmethod
    def get_all_events():
        """Fetches all upcoming events."""
        from app import supabase
        try:
            # Fetch events sorted by date
            response = supabase.table('events')\
                .select('*')\
                .order('event_date', desc=False)\
                .execute()
            return response.data
        except Exception as e:
            print(f"Error fetching events: {e}")
            return []
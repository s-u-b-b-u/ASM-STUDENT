# server/app/routes.py
from flask import Blueprint, jsonify, request
from app.models import StudentModel, ProjectModel
from app.models import StudentModel, ProjectModel, SkillsModel
from app.models import ConnectionModel
from app.models import ChatModel, EventModel

# Define the Blueprint
bp = Blueprint('api', __name__, url_prefix='/api')

# --- HEALTH CHECK ---
@bp.route('/')
def home():
    return jsonify({"message": "Student Portal API is Running!"})

# --- PROFILE ENDPOINTS ---

@bp.route('/student/<user_id>', methods=['GET'])
def get_student_profile(user_id):
    """ Get full user profile (Profile + Student info) """
    data = StudentModel.get_full_profile(user_id)
    if data:
        return jsonify(data), 200
    return jsonify({"error": "User not found"}), 404

@bp.route('/student/<user_id>', methods=['PUT'])
def update_student_profile(user_id):
    """ Update profile details """
    data = request.json
    
    # 1. Separate data for 'profiles' table
    profile_updates = {
        "full_name": data.get("full_name"),
        "bio": data.get("bio"),
        "location": data.get("location"),
        "github_link": data.get("github_link"),
        "linkedin_link": data.get("linkedin_link"),
        "phone": data.get("phone"),
        "avatar_url": data.get("avatar_url")
    }
    
    # 2. Separate data for 'students' table
    student_updates = {
        "department": data.get("department"),
        "cgpa": data.get("cgpa"),
        "current_sem": data.get("current_sem")
    }

    # Clean None values (only update fields that were sent)
    profile_updates = {k: v for k, v in profile_updates.items() if v is not None}
    student_updates = {k: v for k, v in student_updates.items() if v is not None}

    success, message = StudentModel.update_profile(user_id, profile_updates, student_updates)
    
    if success:
        return jsonify({"message": message}), 200
    return jsonify({"error": message}), 500

# --- PROJECT ENDPOINTS ---

@bp.route('/projects/<user_id>', methods=['GET'])
def get_projects(user_id):
    """ Get all projects for a user """
    projects = ProjectModel.get_user_projects(user_id)
    return jsonify(projects), 200


@bp.route('/projects', methods=['POST'])
def add_project():
    data = request.json
    
    # Validation
    if not data.get('user_id') or not data.get('title'):
        return jsonify({"error": "User ID and Title are required"}), 400
    
    # Prepare data (Include the new project_url)
    project_data = {
        "user_id": data.get('user_id'),
        "title": data.get('title'),
        "short_description": data.get('short_description'),
        "full_description": data.get('full_description'),
        "project_url": data.get('project_url'),  # <--- NEW FIELD
        "file_url": data.get('file_url')
    }
        
    new_project = ProjectModel.add_project(project_data)
    
    if new_project:
        return jsonify({"message": "Project added!", "project": new_project}), 201
    return jsonify({"error": "Failed to add project"}), 500

@bp.route('/projects/<project_id>', methods=['DELETE'])
def delete_project(project_id):
    """ Delete a project by ID """
    success = ProjectModel.delete_project(project_id)
    
    if success:
        return jsonify({"message": "Project deleted successfully"}), 200
    return jsonify({"error": "Failed to delete project"}), 500

# --- SKILLS ENDPOINTS ---

@bp.route('/skills/<user_id>', methods=['GET'])
def get_skills(user_id):
    """ Get all skills for a user """
    skills = SkillsModel.get_user_skills(user_id)
    return jsonify(skills), 200

@bp.route('/skills', methods=['POST'])
def add_skill():
    """ Add a new skill """
    data = request.json
    user_id = data.get('user_id')
    skill_name = data.get('skill_name')
    
    if not user_id or not skill_name:
        return jsonify({"error": "User ID and Skill Name are required"}), 400
        
    new_skill, error = SkillsModel.add_skill(user_id, skill_name)
    
    if new_skill:
        return jsonify(new_skill), 201
    elif error == "Skill already exists":
         return jsonify({"error": error}), 409 # Conflict error
    return jsonify({"error": "Failed to add skill"}), 500

@bp.route('/skills/<skill_id>', methods=['DELETE'])
def delete_skill(skill_id):
    """ Delete a skill """
    success = SkillsModel.delete_skill(skill_id)
    if success:
        return jsonify({"message": "Skill deleted"}), 200
    return jsonify({"error": "Failed to delete skill"}), 500

# --- CONNECTION ENDPOINTS ---

@bp.route('/connections/sent/<user_id>', methods=['GET'])
def get_sent_connections(user_id):
    data = ConnectionModel.get_sent_requests(user_id)
    return jsonify(data), 200

@bp.route('/connections/received/<user_id>', methods=['GET'])
def get_received_connections(user_id):
    data = ConnectionModel.get_received_requests(user_id)
    return jsonify(data), 200

@bp.route('/connections/<connection_id>', methods=['PUT'])
def update_connection_status(connection_id):
    data = request.json
    new_status = data.get('status')
    
    if not new_status:
        return jsonify({"error": "Status is required"}), 400

    if ConnectionModel.update_status(connection_id, new_status):
        return jsonify({"message": "Status updated"}), 200
    return jsonify({"error": "Failed to update"}), 500

@bp.route('/explore/<user_id>', methods=['GET'])
def get_explore_list(user_id):
    """
    Returns a list of all users with an added 'connection_status' field.
    """
    # 1. Get all users (Alumni/Students)
    all_users = StudentModel.get_all_students_except(user_id)
    
    # 2. Get my existing connections (to know who I already requested)
    my_connections = ConnectionModel.get_all_connections_status(user_id)

    # 3. Merge them
    final_list = []
    for user in all_users:
        # Add a 'status' field to the user object (Pending, Accepted, or None)
        user['connection_status'] = my_connections.get(user['id'], None) 
        final_list.append(user)

    return jsonify(final_list), 200

@bp.route('/connect', methods=['POST'])
def send_connection_request():
    data = request.json
    sender_id = data.get('sender_id')
    receiver_id = data.get('receiver_id')

    if not sender_id or not receiver_id:
        return jsonify({"error": "Missing IDs"}), 400

    success, message = ConnectionModel.send_request(sender_id, receiver_id)
    
    if success:
        return jsonify({"message": message}), 201
    return jsonify({"error": message}), 409 # 409 Conflict

# --- CHAT ENDPOINTS ---

@bp.route('/chats/contacts/<user_id>', methods=['GET'])
def get_chat_contacts(user_id):
    contacts = ChatModel.get_contacts(user_id)
    return jsonify(contacts), 200

@bp.route('/chats/messages/<user_id>/<other_id>', methods=['GET'])
def get_chat_messages(user_id, other_id):
    messages = ChatModel.get_messages(user_id, other_id)
    return jsonify(messages), 200

@bp.route('/chats/send', methods=['POST'])
def send_message():
    data = request.json
    msg = ChatModel.send_message(data.get('sender_id'), data.get('receiver_id'), data.get('content'))
    if msg:
        return jsonify(msg), 201
    return jsonify({"error": "Failed to send"}), 500

@bp.route('/events', methods=['GET'])
def get_events():
    """ Get all events for the home page """
    events = EventModel.get_all_events()
    return jsonify(events), 200
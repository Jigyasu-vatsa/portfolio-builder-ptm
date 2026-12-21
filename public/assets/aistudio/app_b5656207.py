from flask import Flask, flash, render_template, request, jsonify, session, redirect, url_for, g, get_flashed_messages, current_app
from flask_cors import CORS
from datetime import datetime, timedelta
import mysql.connector
from werkzeug.security import generate_password_hash, check_password_hash
import uuid # For generating unique IDs
import json   # For handling JSON data in database
import re     # For creating URL slugs
from functools import wraps # For admin_required decorator
import os # Import os for file path operations
from werkzeug.utils import secure_filename # Import secure_filename for safe file uploads
#from io import BytesIO
#from weasyprint import HTML, CSS
import razorpay
import hmac
import hashlib
from jigs_portfolio_builder_python.jigs_portfolio_builder_db_initialize import create_tables_if_not_exists
from jigs_portfolio_builder_python.chatbot_voice_assistant_responses import get_voice_response, get_chatbot_response
import os
from dotenv import load_dotenv


load_dotenv() # This line loads the variables from .env into os.environ

# Load from environment variables (assuming you've set them up correctly)
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET')



# --- Optional: Add a check to ensure keys were loaded ---
if not RAZORPAY_KEY_ID or not RAZORPAY_KEY_SECRET:
    # It's good practice to handle cases where keys might not be found
    # For development, you might raise an error; for production, you might log and shut down gracefully
    raise ValueError("Razorpay API keys (RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET) not found in environment variables. "
                     "Please ensure your .env file is correctly configured and located, or set them as system environment variables.")

razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

razorpay_client.set_app_details("Jigs Social Platform") 


app = Flask(__name__)
CORS(app)


# Generate one using: import secrets; print(secrets.token_hex(32))\
app.secret_key = os.environ.get('App_Secret_Key')




# Configuration for file uploads
# Ensure UPLOAD_FOLDER is an absolute path relative to the app's root
UPLOAD_FOLDER = os.path.join(app.root_path, 'static', 'profile_photos')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
MAX_FILE_SIZE_KB = 100 # Maximum file size in KB
MIN_FILE_SIZE_KB = 25 # Minimum file size in KB
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Create the upload folder if it doesn't exist
# Use exist_ok=True for robustness
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER, exist_ok=True) # Added exist_ok=True


# --- Define Plan Details ---
plan_details = {
    "basic": {"amount": 21.00, "plan_duration_days": 90, "display_duration": "Quaterly"},
    "premium": {"amount": 51.00, "plan_duration_days": 180, "display_duration": "Half-Yearly"},
    "elite": {"amount": 151.00, "plan_duration_days": 365, "display_duration": "One-Time"}
}


# --- Database connection details ---
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '1234',
    'database': 'jigsaportfoliobuilder' # Ensure this database exists
}

def get_db_connection():
    """Establishes and returns a database connection."""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except mysql.connector.Error as err:
        print(f"Error connecting to database: {err}")
        return None


# Database initialization
with app.app_context():
    create_tables_if_not_exists()

# --- Helper function to create a URL slug ---
def create_slug(text):
    """Generates a URL-friendly slug from text."""
    if not text:
        return ""
    # Convert to lowercase, remove non-alphanumeric, replace spaces with hyphens
    slug = re.sub(r'[^\w\s-]', '', text).strip().lower()
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug

# Helper function to log admin actions
def log_admin_action(admin_id, action_type, description, target_id=None):
    conn = get_db_connection()
    if conn is None:
        print("Failed to connect to DB for admin logging.")
        return
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO admin_logs (admin_id, action_type, description, target_id) VALUES (%s, %s, %s, %s)",
            (admin_id, action_type, description, target_id)
        )
        conn.commit()
    except mysql.connector.Error as err:
        print(f"Error logging admin action: {err}")
    finally:
        cursor.close()
        conn.close()

# --- Admin Decorator ---
def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session or not session.get('is_admin'):
            # Redirect to login with a message or show an error page
            return render_template('error.html', message="Access Denied: Admin privileges required.", error_code=403), 403
        return f(*args, **kwargs)
    return decorated_function

# --- Login Decorator ---
def login_required(f):
    """
    Decorator to check if a user is logged in.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            # Store the intended URL for redirect after login
            session['next_url'] = request.url
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function


# New: This function runs before every request


try:
    with app.open_resource('templates/popup_render.html', 'r') as f:
        app.config['INJECTED_MODAL_HTML_AND_JS'] = f.read() # Store in app.config
    
except FileNotFoundError:
    print("Warning: popup_render.html not found. Universal modal injection will not work.")
except Exception as e:
    print(f"Error loading popup_render.html: {e}")

@app.before_request
def load_user_data():
    g.username = None
    g.user_subscription = 'free'
    g.is_admin = False
    
    if 'user_id' in session:
        conn = get_db_connection()
        if conn:
            cursor = conn.cursor(dictionary=True)
            try:
                cursor.execute("SELECT id, username, email, is_admin, subscription_status, end_date FROM users WHERE id = %s", (session['user_id'],))
                user = cursor.fetchone()
                
                if user:
                                        
                    g.username = user
                    g.user_subscription = user['subscription_status']
                    g.is_admin = bool(user['is_admin'])
                    session['is_admin'] = bool(user['is_admin'])
                    session['user_subscription'] = user['subscription_status']

                else:
                    session.pop('user_id', None)
                    session.pop('username', None)
                    session.pop('is_admin', None)
                    session.pop('user_subscription', None)
                
            except Exception as err:
                print(f"Error loading user data: {err}")
            finally:
                cursor.close()
                conn.close()

@app.after_request
def inject_universal_modal(response):
    # Skip if response is JSON, a redirect, or not an HTML page
    if response.is_json or response.status_code == 302 or 'text/html' not in response.content_type:
        return response

    EXCLUDED_PATHS = [ '/logout'] # Add more paths if needed

    if request.path in EXCLUDED_PATHS:
        print(f"Skipping universal modal injection for excluded path: {request.path}")
        return response
    
    flashed_messages = get_flashed_messages(with_categories=True)
    # Get modal content from app.config
    modal_content = current_app.config.get('INJECTED_MODAL_HTML_AND_JS', '') 

    print(f"DEBUG (after_request): Flashed messages retrieved: {flashed_messages}")
    print(f"DEBUG (after_request): INJECTED_MODAL_HTML_AND_JS is loaded (from config): {bool(modal_content)}")

    if flashed_messages and modal_content:
        print("DEBUG (after_request): Condition for injecting modal met.")
        flashed_data_script_tag = f"""<script id="flashed-data-from-backend" type="application/json">{json.dumps({"messages": flashed_messages})}</script>"""

        if '</body>' in response.get_data(as_text=True):
            content = response.get_data(as_text=True)
            modified_content = content.replace('</body>', flashed_data_script_tag + modal_content + '</body>')
            response.set_data(modified_content)
            response.headers['Content-Length'] = len(response.data)
            print("DEBUG (after_request): Modal content injected successfully.")
        else:
            print("Warning: No </body> tag found to inject universal modal content.")
    else:
        print("DEBUG (after_request): Condition for injecting modal NOT met (either no flashes or content not loaded).")
    return response


# --- Routes ---
    
@app.route('/')
def index():
    print("I'm in Index")
    """Renders the main landing page, showing user's portfolio if logged in."""
    username = session.get('username')
    user_id = session.get('user_id')
    portfolio_data = None
    user_portfolio_slug = None
    
    # g.user_subscription and g.is_admin are already set by before_request
    # No need for global is_basic, is_premium, is_elite variables anymore

    if user_id:
        conn = get_db_connection()
        if conn:
            try:
                cursor = conn.cursor(dictionary=True)
                # Fetch user's current portfolio
                cursor.execute("""
                    SELECT p.current_data, p.unique_url_slug
                    FROM portfolios p
                    WHERE p.user_id = %s
                """, (user_id,))
                user_portfolio = cursor.fetchone()
                
                if user_portfolio:
                    if user_portfolio['current_data']:
                        portfolio_data = json.loads(user_portfolio['current_data'])
                    user_portfolio_slug = user_portfolio['unique_url_slug']
            except mysql.connector.Error as err:
                print(f"Database error fetching user portfolio for index: {err}")
            finally:
                if conn.is_connected():
                    conn.close()
    
    return render_template('index.html', 
                           username=username, 
                           portfolio_data=portfolio_data, 
                           user_portfolio_slug=user_portfolio_slug,
                           user_subscription=g.user_subscription, # Pass g.user_subscription directly
                           is_admin=g.is_admin,
                           plan_detail=plan_details) # Pass g.is_admin directly


@app.route('/login', methods=['GET', 'POST'])
def login():
    """Handles user login."""
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']

        if not username or not password:
            return jsonify({'message': 'Username and password are required!'}), 400

        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.'}), 500

        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT id, username, password_hash, is_admin, subscription_status, end_date FROM users WHERE username = %s", (username,))
            user = cursor.fetchone()
            
            if user and check_password_hash(user['password_hash'], password):
                session['user_id'] = str(user['id'])
                session['username'] = user['username']
                session['is_admin'] = user['is_admin']
                session['user_subscription'] = user['subscription_status'] # Store subscription status

                if user['subscription_status']=='free':
                    flash(json.dumps({
                        'message': "Subscribe us! Please subscribe to publish your portfolio.",
                        'action': 'redirect',
                        'url': url_for('index', _anchor='pricing'),
                        'button_text': 'Renew Now'
                        }), "warning")
                elif user['subscription_status'] in ('basic', 'premium'):
                    if user['end_date'] and user['end_date'] < datetime.now():
                        cursor.execute("UPDATE users SET subscription_status = %s, end_date = %s WHERE id = %s", ('free', None, user['id']))
                        conn.commit()
                        session['user_subscription'] = 'free'
                        user['subscription_status'] = 'free'
                        user['end_date'] = None
                        flash(json.dumps({
                            'message': "Your subscription has expired. Please upgrade to continue enjoying premium features!",
                            'action': 'redirect',
                            'url': url_for('index', _anchor='pricing'),
                            'button_text': 'Upgrade Now'
                            }), "error")
                    elif user['end_date'] and datetime.now() < user['end_date'] < (datetime.now() + timedelta(days=7)):
                        flash(json.dumps({
                            'message': "Your subscription is expiring soon! Please renew to avoid interruption.",
                            'action': 'redirect',
                            'url': url_for('index', _anchor='pricing'),
                            'button_text': 'Renew Now'
                            }), "warning")
            
                next_url = session.pop('next_url', url_for('index'))
                return jsonify({'message': 'Login successful!', 'redirect': next_url}), 200
            else:
                return jsonify({'message': 'Invalid username or password.'}), 401

                
        except mysql.connector.Error as err:
            print(f"Database error during login: {err}")
            return jsonify({'message': 'Database error during login.'}), 500
        finally:
            if conn and conn.is_connected():
                conn.close()
    return render_template('login.html')

@app.route('/register', methods=['GET', 'POST'])
def register():
    """Handles new user registration and initial portfolio creation."""
    if request.method == 'POST':
        username = request.form['username']
        email = request.form['email']
        password = request.form['password']

        if not username or not email or not password:
            return jsonify({'message': 'All fields are required!'}), 400

        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.'}), 500

        try:
            cursor = conn.cursor()
            # Check if username or email already exists
            cursor.execute("SELECT id FROM users WHERE username = %s OR email = %s", (username, email))
            existing_user = cursor.fetchone()
            if existing_user:
                return jsonify({'message': 'Username or email already exists.'}), 409

            hashed_password = generate_password_hash(password)
            user_id = str(uuid.uuid4())

            # Default to 'free' plan for new registrations
            cursor.execute(
                "INSERT INTO users (id, username, email, password_hash, created_at, subscription_status, is_admin) VALUES (%s, %s, %s, %s, %s, %s, %s)",
                (user_id, username, email, hashed_password, datetime.now(), 'free', False)
            )
            conn.commit()

            # Create an initial empty portfolio for the new user
            portfolio_id = str(uuid.uuid4())
            unique_url_slug = create_slug(username)
            
            # Ensure slug uniqueness
            original_slug = unique_url_slug
            counter = 1
            while True:
                cursor.execute("SELECT id FROM portfolios WHERE unique_url_slug = %s", (unique_url_slug,))
                if not cursor.fetchone():
                    break
                unique_url_slug = f"{original_slug}-{uuid.uuid4().hex[:4]}"
                counter += 1

            initial_portfolio_data = json.dumps({
                "personal": {
                    "name": username.capitalize(),
                    "headline": "Aspiring Professional",
                    "email": email
                },
                "about_me": "",
                "education": [],
                "experience": [],
                "skills": [],
                "projects": [],
                "contact": {"email": email, "phone": "", "linkedin": "", "github": ""},
                "profile_photo_url": "", # Added for profile photo
                "profile_photo_revisions": [] # Added for profile photo revisions
            })

            cursor.execute(
                "INSERT INTO portfolios (id, user_id, unique_url_slug, current_data, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s)",
                (portfolio_id, user_id, unique_url_slug, initial_portfolio_data, datetime.now(), datetime.now())
            )
            conn.commit()

            return jsonify({'message': 'Registration successful! Please log in.', 'redirect': url_for('login')}), 201
        except mysql.connector.Error as err:
            print(f"Database error during registration: {err}")
            conn.rollback()
            return jsonify({'message': 'Database error during registration.'}), 500
        finally:
            if conn and conn.is_connected():
                conn.close()
    return render_template('register.html')

@app.route('/logout')
@login_required
def logout():
    """Logs out the user by clearing session."""
    session.pop('user_id', None)
    session.pop('username', None)
    session.pop('is_admin', None)
    session.pop('user_subscription', None)
    return redirect(url_for('index'))




# NEW: Endpoint for real-time username availability check
@app.route('/check_username_availability', methods=['POST'])
def check_username_availability():
    data = request.get_json()
    username = data.get('username')

    if not username:
        return jsonify({"available": False, "message": "Username is required."}), 400

    conn = get_db_connection() # Assuming you have this function
    if not conn:
        return jsonify({'available': False, 'message': 'Database connection error.'}), 500

    try:
        cursor = conn.cursor()
        # Query to check if the username already exists
        cursor.execute("SELECT id FROM users WHERE username = %s", (username,))
        existing_user = cursor.fetchone()
        
        if existing_user:
            return jsonify({"available": False, "message": "Username is already taken."})
        else:
            return jsonify({"available": True, "message": "Username is available."})
    except mysql.connector.Error as err:
        print(f"Database error checking username availability: {err}")
        return jsonify({'available': False, 'message': 'Database error during check.'}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()

# NEW: Endpoint for real-time email availability check
@app.route('/check_email_availability', methods=['POST'])
def check_email_availability():
    data = request.get_json()
    email = data.get('email')

    if not email:
        return jsonify({"available": False, "message": "Email is required."}), 400

    conn = get_db_connection() # Assuming you have this function
    if not conn:
        return jsonify({'available': False, 'message': 'Database connection error.'}), 500

    try:
        cursor = conn.cursor()
        # Query to check if the email already exists
        cursor.execute("SELECT id FROM users WHERE email = %s", (email,))
        existing_email = cursor.fetchone()
        
        if existing_email:
            return jsonify({"available": False, "message": "Email is already registered."})
        else:
            return jsonify({"available": True, "message": "Email is available."})
    except mysql.connector.Error as err:
        print(f"Database error checking email availability: {err}")
        return jsonify({'available': False, 'message': 'Database error during check.'}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()





@app.route('/onboarding')
@login_required # Ensure only logged-in users can access
def onboarding():
    """Renders the portfolio building form for logged-in users."""
    user_id = session['user_id']
    portfolio_data = {}
    user_subscription=g.user_subscription
    conn = get_db_connection()
    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT current_data, unique_url_slug FROM portfolios WHERE user_id = %s", (user_id,))
            result = cursor.fetchone()
            if result and result['current_data']:
                portfolio_data = json.loads(result['current_data'])
            if result and result['unique_url_slug']:
                url_slug = result['unique_url_slug']
        except mysql.connector.Error as err:
            print(f"Error fetching portfolio for onboarding: {err}")
        finally:
            if conn.is_connected():
                conn.close()
    
    if user_subscription == 'free':
        return render_template('upgrade_error.html', plan_detail=plan_details, message="Illegal practice.")
    
    # g.user_subscription is available here due to before_request
    return render_template('onboarding_form.html', portfolio_data=portfolio_data, user_subscription=g.user_subscription, url_slug=url_slug)


@app.route('/save_portfolio_data', methods=['POST'])
@login_required # Ensure only logged-in users can save data
def save_portfolio_data():
    """Saves/updates portfolio data and creates a revision."""
    user_id = session['user_id']
    received_data = request.json
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'message': 'Database connection error.'}), 500

    try:
        cursor = conn.cursor(dictionary=True)
        # Fetch current portfolio data and user's subscription to determine revision limit
        cursor.execute("SELECT p.id, p.current_data, u.subscription_status FROM portfolios p JOIN users u ON p.user_id = u.id WHERE p.user_id = %s", (user_id,))
        current_portfolio_info = cursor.fetchone()

        if not current_portfolio_info:
            return jsonify({'message': 'Portfolio not found for user.'}), 404

        portfolio_id = current_portfolio_info['id']
        old_data = current_portfolio_info['current_data']
        user_subscription = current_portfolio_info['subscription_status']

        revision_limit = 0 # Default for free/basic
        if user_subscription == 'premium':
            revision_limit = 2
        elif user_subscription == 'elite':
            revision_limit = 5

        # Save current data as a revision (only if old_data exists and a limit is set)
        if old_data and revision_limit > 0:
            revision_id = str(uuid.uuid4())
            cursor.execute("SELECT MAX(revision_number) as max_rev FROM portfolio_revisions WHERE portfolio_id = %s", (portfolio_id,))
            max_rev_row = cursor.fetchone()
            new_revision_number = (max_rev_row['max_rev'] or 0) + 1

            insert_revision_sql = "INSERT INTO portfolio_revisions (id, portfolio_id, revision_data, created_at, revision_number) VALUES (%s, %s, %s, %s, %s)"
            insert_revision_values = (revision_id, portfolio_id, old_data, datetime.now().strftime('%Y-%m-%d %H:%M:%S'), new_revision_number)
            cursor.execute(insert_revision_sql, insert_revision_values)
            conn.commit()

            # Delete older revisions if exceeding the limit
            # This query ensures only the 'revision_limit' most recent revisions are kept
            delete_revisions_sql = """
                DELETE FROM portfolio_revisions
                WHERE portfolio_id = %s
                AND id NOT IN (
                    SELECT id FROM (
                        SELECT id FROM portfolio_revisions
                        WHERE portfolio_id = %s
                        ORDER BY created_at DESC, revision_number DESC
                        LIMIT %s
                    ) AS latest_revisions_subquery
                )
            """
            delete_revisions_values = (portfolio_id, portfolio_id, revision_limit)
            cursor.execute(delete_revisions_sql, delete_revisions_values)
            conn.commit()


        # Update the main portfolio data
        new_data = json.dumps(received_data)
        update_portfolio_sql = "UPDATE portfolios SET current_data = %s, updated_at = %s WHERE user_id = %s"
        update_portfolio_values = (new_data, datetime.now().strftime('%Y-%m-%d %H:%M:%S'), user_id)
        print(f"Executing UPDATE portfolio: SQL='{update_portfolio_sql}', Values={update_portfolio_values}")
        cursor.execute(update_portfolio_sql, update_portfolio_values)
        conn.commit()

        return jsonify({'message': 'Portfolio saved successfully!'}), 200
    except mysql.connector.Error as err:
        print(f"Database error saving portfolio: {err}")
        conn.rollback()
        return jsonify({'message': 'Database error saving portfolio.'}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()

@app.route('/portfolio_revisions')
@login_required # Ensure user is logged in
def portfolio_revisions():
    """Renders a page showing a list of portfolio revisions, based on subscription."""
    # Access g.user_subscription set by before_request
    user_subscription = g.user_subscription

    # Deny access if not premium or elite
    if user_subscription not in ('premium', 'elite'):
        flash(json.dumps({
                        'message': "Upgrade for Revisions! Please subscribe to access revisions.",
                        'action': 'redirect',
                        'url': url_for('index', _anchor='pricing'),
                        'button_text': 'Upgrade Now'
                        }), "warning")
        return render_template('upgrade_error.html', plan_detail=plan_details, message="Access Denied: Portfolio revisions are a Premium or Elite feature. Please upgrade your plan.", error_code=403), 403
    
    user_id = session['user_id']
    revisions = []
    revision_limit = 0
    if user_subscription == 'premium':
        revision_limit = 2
    elif user_subscription == 'elite':
        revision_limit = 5

    conn = get_db_connection()
    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            # Fetch revisions, limited by the user's subscription plan
            cursor.execute(f"""
                SELECT pr.revision_data, pr.created_at, pr.revision_number, pr.id as revision_id
                FROM portfolio_revisions pr
                JOIN portfolios p ON pr.portfolio_id = p.id
                WHERE p.user_id = %s
                ORDER BY pr.created_at DESC, pr.revision_number DESC
                LIMIT %s
            """, (user_id, revision_limit)) # Apply limit here for display
            revisions_db = cursor.fetchall()

            for rev in revisions_db:
                rev_data = json.loads(rev['revision_data'])
                revisions.append({
                    'revision_id': rev['revision_id'],
                    'revision_number': rev['revision_number'],
                    'created_at': rev['created_at'].strftime('%Y-%m-%d %H:%M:%S'),
                    'summary': rev_data.get('personal', {}).get('headline', 'No Headline Provided')
                })
        except mysql.connector.Error as err:
            print(f"Error fetching portfolio revisions: {err}")
        finally:
            if conn.is_connected():
                conn.close()
    
    return render_template('portfolio_revisions.html', revisions=revisions, revision_limit=revision_limit, user_subscription=user_subscription)

@app.route('/restore_portfolio_revision/<revision_id>', methods=['POST'])
@login_required # Ensure user is logged in
def restore_portfolio_revision(revision_id):
    """Restores a selected portfolio revision as the current live portfolio."""
    user_id = session['user_id']
    user_subscription = g.user_subscription # Get subscription from g

    # Deny access if not premium or elite
    if user_subscription not in ('premium', 'elite'):
        return jsonify({'message': 'Access Denied: Restoring revisions is a Premium or Elite feature.'}), 403
    
    conn = get_db_connection()
    if not conn:
        return jsonify({'message': 'Database connection error.'}), 500
    
    try:
        cursor = conn.cursor(dictionary=True)
        # Verify the revision belongs to the logged-in user and is within their allowed limit
        # This query needs to be careful not to expose revisions beyond the limit
        
        # First, get the portfolio_id for the user
        cursor.execute("SELECT id FROM portfolios WHERE user_id = %s", (user_id,))
        portfolio_id_row = cursor.fetchone()
        if not portfolio_id_row:
            return jsonify({'message': 'Portfolio not found for user.'}), 404
        portfolio_id = portfolio_id_row['id']

        # Determine the revision limit for the current user
        revision_limit = 0
        if user_subscription == 'premium':
            revision_limit = 2
        elif user_subscription == 'elite':
            revision_limit = 5

        # Fetch the revision to restore, ensuring it's one of the 'N' most recent
        cursor.execute(f"""
            SELECT pr.revision_data
            FROM portfolio_revisions pr
            WHERE pr.id = %s
            AND pr.portfolio_id = %s
            AND pr.id IN (
                SELECT sub_pr.id FROM (
                    SELECT id FROM portfolio_revisions
                    WHERE portfolio_id = %s
                    ORDER BY created_at DESC, revision_number DESC
                    LIMIT %s
                ) AS sub_pr
            )
        """, (revision_id, portfolio_id, portfolio_id, revision_limit))
        revision_to_restore = cursor.fetchone()

        if not revision_to_restore:
            return jsonify({'message': 'Revision not found or unauthorized, or outside your plan\'s limit.'}), 404
        
        restored_data = revision_to_restore['revision_data']

        # Update the current_data of the portfolio
        cursor.execute(
            "UPDATE portfolios SET current_data = %s, updated_at = %s WHERE id = %s",
            (restored_data, datetime.now().strftime('%Y-%m-%d %H:%M:%S'), portfolio_id)
        )
        conn.commit()
        return jsonify({'message': 'Portfolio successfully restored!'}), 200

    except mysql.connector.Error as err:
        print(f"Database error restoring portfolio: {err}")
        conn.rollback()
        return jsonify({'message': 'Database error restoring portfolio.'}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()




PORTFOLIO_TEMPLATES = {
    1: 'portfolio_templates/template_1_classic.html',
    2: 'portfolio_templates/template_2_modern.html',
    3: 'portfolio_templates/template_3_creative.html',
    4: 'portfolio_templates/template_4_minimal.html',
    5: 'portfolio_templates/template_5_professional.html',
    # Add more as needed
}

# Define a mapping for template IDs to filenames
PORTFOLIO_TEMPLATES = {
    1: 'portfolio_templates/template_1_classic.html',
    2: 'portfolio_templates/template_2_modern.html',
    3: 'portfolio_templates/template_3_creative.html',
    4: 'portfolio_templates/template_4_minimal.html',
    5: 'portfolio_templates/template_5_professional.html',
    # Add more as needed, ensure these files exist in your templates/portfolio_templates/ directory
}

@app.route('/portfolio/<username_slug>')
def user_portfolio(username_slug):
    """Displays a public user portfolio based on the unique slug."""
    conn = get_db_connection()
    portfolio_data = None
    owner_subscription_status = 'free' # Default for owner if not found
    owner_selected_template_id = 1 # Default template ID (Classic)

    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("""
                SELECT p.current_data, u.username, u.subscription_status, u.id as user_id, p.selected_template_id
                FROM portfolios p
                JOIN users u ON p.user_id = u.id
                WHERE p.unique_url_slug = %s
            """, (username_slug,))
            result = cursor.fetchone()

            if result and result['current_data']:
                portfolio_data = json.loads(result['current_data'])
                # Add the owner's user_id to portfolio_data for comparison in template
                portfolio_data['user_id'] = result['user_id']
                owner_subscription_status = result['subscription_status']
                # Fetch the selected_template_id from the portfolios table
                if result['selected_template_id'] is not None:
                    owner_selected_template_id = result['selected_template_id']
            else:
                return render_template('portfolio_not_found.html', slug=username_slug), 404
        except mysql.connector.Error as err:
            print(f"Database error fetching public portfolio: {err}")
            return render_template('error.html', message="Database error fetching portfolio."), 500
        finally:
            if conn.is_connected():
                conn.close()

    # If the portfolio owner is on a free plan, redirect or show upgrade message
    if owner_subscription_status == 'free':
        return render_template('upgrade_error.html', plan_detail=plan_details, message="Illegal practice.")

    # Determine which template to render based on owner's elite status and selected template
    template_to_render = 'public_portfolio.html' # Fallback for non-elite or if template_id is invalid
    if owner_subscription_status == 'elite' and owner_selected_template_id in PORTFOLIO_TEMPLATES:
        template_to_render = PORTFOLIO_TEMPLATES[owner_selected_template_id]
    # If the owner is not elite, they get the default 'public_portfolio.html'
    # You might want to adjust this logic if 'premium' users also get a specific default template

    # Pass all necessary data to the selected template
    return render_template(template_to_render,
                           portfolio=portfolio_data,
                           username_slug=username_slug,
                           owner_subscription_status=owner_subscription_status,
                           user_subscription=session.get('user_subscription', 'basic') # Viewer's subscription status
                          )


@app.route('/select_portfolio_template', methods=['POST'])
def select_portfolio_template():
    """Allows an elite user to select their preferred portfolio template."""
    # Ensure user is logged in and is an elite member
    if 'user_id' not in session or session.get('user_subscription') != 'elite':
        return redirect(url_for('login')) # Or render an error page

    selected_template_id = request.form.get('template_id', type=int)
    user_id = session['user_id']

    if selected_template_id not in PORTFOLIO_TEMPLATES:
        # If invalid template ID, redirect back to selection page with an error
        return redirect(url_for('choose_portfolio_template', error_message="Invalid template selected."))

    conn = get_db_connection()
    if conn:
        try:
            cursor = conn.cursor()
            # Update the selected_template_id in the 'portfolios' table
            cursor.execute("""
                UPDATE portfolios
                SET selected_template_id = %s
                WHERE user_id = %s
            """, (selected_template_id, user_id))
            conn.commit()

            # After successful update, fetch the username_slug from the database
            cursor.execute("SELECT unique_url_slug FROM portfolios WHERE user_id = %s", (user_id,))
            portfolio_result = cursor.fetchone()
            if portfolio_result:
                username_slug = portfolio_result[0] # Get the slug
                # Redirect to the user's portfolio page to show the new template
                return redirect(url_for('user_portfolio', username_slug=username_slug))
            else:
                # This case implies no portfolio exists for the user_id, which shouldn't happen if they are elite
                return redirect(url_for('choose_portfolio_template', error_message="Portfolio not found for your user ID."))

        except mysql.connector.Error as err:
            print(f"Database error updating template: {err}")
            # Redirect back to selection page with an error message
            return redirect(url_for('choose_portfolio_template', error_message="An error occurred while updating the template."))
        finally:
            if conn.is_connected():
                conn.close()
    # Fallback if database connection fails
    return redirect(url_for('choose_portfolio_template', error_message="Database connection error."))


# ROUTE TO RENDER THE TEMPLATE SELECTION PAGE
@app.route('/choose_portfolio_template')
def choose_portfolio_template():
    """Renders the page where elite users can choose their portfolio template."""
    # Check if the user is logged in and has an 'elite' subscription
    if 'user_id' not in session or session.get('user_subscription') != 'elite':
        # Redirect to login or show an error if not authorized
        return redirect(url_for('login')) # Or render_template('unauthorized.html')

    user_id = session['user_id']
    portfolio_data = None
    current_selected_template_id = 1 # Default to Classic
    username_slug = None # Initialize username_slug here

    conn = get_db_connection()
    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            # Fetch the portfolio data and selected template ID for the logged-in user
            cursor.execute("""
                SELECT p.current_data, p.selected_template_id, p.unique_url_slug
                FROM portfolios p
                WHERE p.user_id = %s
            """, (user_id,))
            result = cursor.fetchone()

            if result:
                if result['current_data']:
                    portfolio_data = json.loads(result['current_data'])
                if result['selected_template_id'] is not None:
                    current_selected_template_id = result['selected_template_id']
                username_slug = result['unique_url_slug'] # Fetch username_slug
            else:
                # If no portfolio found, set a default slug or handle
                username_slug = session.get('username_slug', 'default-user') # Fallback
                portfolio_data = {} # Ensure portfolio_data is not None

        except mysql.connector.Error as err:
            print(f"Database error fetching portfolio data for template selection: {err}")
            # Handle error gracefully, perhaps set portfolio_data to an empty dict
            portfolio_data = {}
            username_slug = session.get('username_slug', 'default-user') # Fallback
        finally:
            if conn.is_connected():
                conn.close()

    # Get any error message from the redirect (if applicable)
    error_message = request.args.get('error_message')

    # Pass the fetched portfolio data, the currently selected template ID, and any error message to the template
    return render_template('template_selection.html',
                           portfolio=portfolio_data,
                           current_selected_template_id=current_selected_template_id,
                           error_message=error_message,
                           username_slug=username_slug # Pass username_slug to the template
                           )

# ROUTE FOR PREVIEWING TEMPLATES (renders the specified template)
@app.route('/preview_portfolio/<username_slug>/<int:template_id>')
def preview_portfolio(username_slug, template_id):
    """
    Displays a preview of a user's portfolio using a specific template ID,
    without saving the template selection to the database.
    """
    # For simplicity, we'll assume it's accessible for now.
    # In a real app, you might add authentication/authorization checks here
    # to ensure only the owner or authorized viewers can preview.

    if template_id not in PORTFOLIO_TEMPLATES:
        return render_template('error.html', message="Invalid template ID for preview."), 404

    conn = get_db_connection()
    portfolio_data = None
    owner_subscription_status = 'free' # Default for preview context

    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("""
                SELECT p.current_data, u.username, u.subscription_status, u.id as user_id
                FROM portfolios p
                JOIN users u ON p.user_id = u.id
                WHERE p.unique_url_slug = %s
            """, (username_slug,))
            result = cursor.fetchone()

            if result and result['current_data']:
                portfolio_data = json.loads(result['current_data'])
                portfolio_data['user_id'] = result['user_id'] # Pass user_id for header logic
                owner_subscription_status = result['subscription_status']
            else:
                return render_template('portfolio_not_found.html', slug=username_slug), 404
        except mysql.connector.Error as err:
            print(f"Database error fetching preview portfolio: {err}")
            return render_template('error.html', message="Database error fetching preview portfolio."), 500
        finally:
            if conn.is_connected():
                conn.close()

    # Render the specified template with the fetched portfolio data
    # For preview, we don't care about the owner's actual selected_template_id
    # We force the rendering of the requested template_id
    return render_template(PORTFOLIO_TEMPLATES[template_id],
                           portfolio=portfolio_data,
                           username_slug=username_slug,
                           owner_subscription_status=owner_subscription_status,
                           user_subscription=session.get('user_subscription', 'basic') # Viewer's subscription status
                          )





"""@app.route('/portfolio/<username_slug>')
def user_portfolio(username_slug):
    #Displays a public user portfolio based on the unique slug.
    conn = get_db_connection()
    portfolio_data = None
    owner_subscription_status = 'free' # Default for owner if not found

    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("""
"""                SELECT p.current_data, u.username, u.subscription_status, u.id as user_id
                FROM portfolios p
                JOIN users u ON p.user_id = u.id
                WHERE p.unique_url_slug = %s
"""            """, (username_slug,))
            result = cursor.fetchone()
            
            if result and result['current_data']:
                portfolio_data = json.loads(result['current_data'])
                # Add the owner's user_id to portfolio_data for comparison in template
                portfolio_data['user_id'] = result['user_id']
                owner_subscription_status = result['subscription_status']
            else:
                return render_template('portfolio_not_found.html', slug=username_slug), 404
        except mysql.connector.Error as err:
            print(f"Database error fetching public portfolio: {err}")
            return render_template('error.html', message="Database error fetching portfolio."), 500
        finally:
            if conn.is_connected():
                conn.close()
    if owner_subscription_status == 'free':
        return render_template('upgrade_error.html', plan_detail=plan_details, message="Illegal practice.")
    
    # Pass the owner's subscription status to the template
    return render_template('public_portfolio.html', 
                           portfolio=portfolio_data, 
                           username_slug=username_slug, 
                           owner_subscription_status=owner_subscription_status)
"""


@app.route('/voice', methods=['POST'])
@login_required # Voice assistant requires login
def voice():
    """Handles voice commands, providing personalized responses for premium/elite users."""
    command = request.json.get('command', '')
    user_id = session.get('user_id') # User ID from session
    user_portfolio_data = None
    
    # Check subscription status from g.user_subscription (set by before_request)
    is_premium_or_elite = g.user_subscription in ('premium', 'elite')

    if user_id and is_premium_or_elite:
        conn = get_db_connection()
        if conn:
            try:
                cursor = conn.cursor(dictionary=True)
                cursor.execute("SELECT current_data FROM portfolios WHERE user_id = %s", (user_id,))
                user_portfolio_row = cursor.fetchone()
                if user_portfolio_row:
                    user_portfolio_data = json.loads(user_portfolio_row['current_data'])
            except mysql.connector.Error as err:
                print(f"Database error fetching user portfolio for voice: {err}")
            finally:
                if conn.is_connected():
                    conn.close()
    
    response_text, action = get_voice_response(command, user_portfolio_data if is_premium_or_elite else None)
    return jsonify({'response': response_text, 'action': action})


@app.route('/chatbot', methods=['POST'])
@login_required # Chatbot requires login
def chatbot():
    """Handles chatbot messages, providing personalized responses for premium/elite users."""
    message = request.json.get('message', '')
    user_id = session.get('user_id') # User ID from session
    user_portfolio_data = None
    
    # Check subscription status from g.user_subscription (set by before_request)
    is_premium_or_elite = g.user_subscription in ('premium', 'elite')

    if user_id and is_premium_or_elite:
        conn = get_db_connection()
        if conn:
            try:
                cursor = conn.cursor(dictionary=True)
                cursor.execute("SELECT current_data FROM portfolios WHERE user_id = %s", (user_id,))
                user_portfolio_row = cursor.fetchone()
                if user_portfolio_row:
                    user_portfolio_data = json.loads(user_portfolio_row['current_data'])
            except mysql.connector.Error as err:
                print(f"Database error fetching user portfolio for chatbot: {err}")
            finally:
                if conn.is_connected():
                    conn.close()
    
    response_text = get_chatbot_response(message, user_portfolio_data if is_premium_or_elite else None)
    return jsonify({'response': response_text})

# --- Feedback Submission Route ---
@app.route('/submit_feedback', methods=['POST'])
def submit_feedback():
    """Handles submission of user feedback."""
    user_id = session.get('user_id')
    username = session.get('username', 'Anonymous')

    data = request.get_json()
    rating = data.get('rating')
    feedback_text = data.get('feedback_text')

    if not all([rating, feedback_text]):
        return jsonify({'message': 'Rating and feedback text are required.'}), 400

    try:
        rating = int(rating)
        if not (1 <= rating <= 5):
            return jsonify({'message': 'Rating must be between 1 and 5.'}), 400
    except ValueError:
        return jsonify({'message': 'Invalid rating value.'}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({'message': 'Database connection error.'}), 500

    try:
        cursor = conn.cursor()
        feedback_id = str(uuid.uuid4())
        
        cursor.execute(
            "INSERT INTO user_feedback (id, user_id, reviewer_name, rating, feedback_text, created_at, is_approved) VALUES (%s, %s, %s, %s, %s, %s, %s)",
            (feedback_id, user_id, username, rating, feedback_text, datetime.now(), False)
        )
        conn.commit()
        return jsonify({'message': 'Feedback submitted successfully! It will be reviewed shortly.'}), 201
    except mysql.connector.Error as err:
        print(f"Database error submitting feedback: {err}")
        conn.rollback()
        return jsonify({'message': 'Database error submitting feedback.'}), 500
    except Exception as e:
        print(f"An unexpected error occurred during feedback submission: {e}")
        return jsonify({'message': 'An unexpected error occurred. Please try again.'}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()

# --- API to fetch user feedback for display on homepage ---
@app.route('/api/user_feedback', methods=['GET'])
def api_user_feedback():
    """Fetches approved user feedback for display on the homepage carousel."""
    conn = get_db_connection()
    feedback_list = []
    if not conn:
        return jsonify({'message': 'Database connection error.'}), 500

    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT reviewer_name, rating, feedback_text FROM user_feedback WHERE is_approved = TRUE ORDER BY created_at DESC")
        feedback_raw = cursor.fetchall()
        
        for fb in feedback_raw:
            feedback_list.append({
                'reviewer_name': fb['reviewer_name'],
                'rating': fb['rating'],
                'feedback_text': fb['feedback_text']
            })
        return jsonify(feedback_list), 200
    except mysql.connector.Error as err:
        print(f"Database error fetching user feedback for API: {err}")
        return jsonify({'message': 'Database error fetching feedback.'}), 500
    except Exception as e:
        print(f"An unexpected error occurred fetching feedback: {e}")
        return jsonify({'message': 'An unexpected error occurred.'}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()




@app.route('/subscribe_plan', methods=['GET', 'POST'])
@login_required
def subscribe_plan():
    user_id = session['user_id']
    
    if request.method == 'POST':
        data = request.get_json()
        plan_name = data.get('plan')

        if not plan_name or plan_name not in plan_details:
            return jsonify({'message': 'Invalid plan selected.', 'success': False}), 400 # Added success: False

        price = plan_details[plan_name]["amount"]
        
        # Check if user is already subscribed to an equivalent or higher plan
        current_plan_order = ['free', 'basic', 'premium', 'elite']
        current_user_plan_index = current_plan_order.index(g.user_subscription)
        selected_plan_index = current_plan_order.index(plan_name)

        if selected_plan_index <= current_user_plan_index:
            return jsonify({
                'message': f'You are already subscribed to the {g.user_subscription.capitalize()} Plan or a higher plan. You cannot purchase a {plan_name.capitalize()} Plan.',
                'already_subscribed': True,
                'success': True, # Mark as success from frontend perspective (handled gracefully)
                'redirect': url_for('onboarding') # Redirect to dashboard or onboarding
            }), 200

        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.', 'success': False}), 500 # Added success: False
        
        try:
            cursor = conn.cursor()
            
            # Amount for Razorpay needs to be in Paise
            amount_in_paise = int(price * 100) 
            
            # 1. Create a record in your 'payments' table with 'created' status
            your_internal_payment_id = str(uuid.uuid4())
            
            cursor.execute(
                "INSERT INTO payments (id, user_id, amount, currency, payment_status, subscription_type, payment_date) "
                "VALUES (%s, %s, %s, %s, %s, %s, %s)",
                (your_internal_payment_id, user_id, price, 'INR', 'created', plan_name, datetime.now())
            )
            conn.commit()

            # 2. Create the Order with Razorpay
            razorpay_order_data = {
                'amount': amount_in_paise,
                'currency': 'INR',
                'receipt': your_internal_payment_id, # Your internal payment ID
                'notes': {
                    'user_id': user_id,
                    'plan_name': plan_name,
                    'internal_payment_id': your_internal_payment_id # Store internal ID in notes too
                }
            }
            
            razorpay_order = razorpay_client.order.create(razorpay_order_data)
            
            # 3. Update your 'payments' table with Razorpay's Order ID
            cursor.execute(
                "UPDATE payments SET razorpay_order_id = %s WHERE id = %s",
                (razorpay_order['id'], your_internal_payment_id)
            )
            conn.commit()
            print(RAZORPAY_KEY_ID)
            # Return Razorpay order details to the frontend
            return jsonify({
                'success': True, # THIS IS NEW - Signal success to frontend
                'message': 'Razorpay order created successfully. Please complete the payment.', # NEW message
                'razorpay_order': { # Wrap Razorpay details in a nested object
                    'order_id': razorpay_order['id'],
                    'amount': razorpay_order['amount'], # Amount from Razorpay (in paise)
                    'currency': razorpay_order['currency'],
                    'key_id': RAZORPAY_KEY_ID, # Razorpay Key ID for frontend
                    'user_name': g.username.get('username', 'Guest'), 
                    'user_email': g.username.get('email', 'guest@example.com'), 
                    'user_contact': g.username.get('phone', '9431400022') 
                }
            }), 200

        except razorpay.errors.BadRequestError as e:
            print(f"Razorpay API Error during order creation for plan {plan_name}: {e}")
            conn.rollback()
            return jsonify({'message': 'Payment initiation failed. Please try again.', 'success': False, 'error': str(e)}), 500
        except Exception as e:
            print(f"Error during {plan_name} subscription order creation: {e}")
            conn.rollback()
            return jsonify({'message': 'An unexpected error occurred.', 'success': False, 'error': str(e)}), 500
        finally:
            if conn and conn.is_connected():
                conn.close()
        
    return redirect(url_for('index'))


@app.route('/payment_success/<payment_id>/<order_id>/<signature>', methods=['GET'])
@login_required
def payment_success(payment_id, order_id, signature):
    user_id = session.get('user_id') 

    if not all([payment_id, order_id, signature, user_id]):
        # This should ideally not happen if Razorpay redirects correctly, but good for safety
        flash('Missing payment details or user session for verification.', 'error')
        return redirect(url_for('onboarding')) # Redirect to a safe place

    conn = get_db_connection()
    if not conn:
        flash('Database connection error during verification.', 'error')
        return redirect(url_for('onboarding'))

    try:
        cursor = conn.cursor(dictionary=True)

        # 1. Fetch the order from your database using razorpay_order_id
        # Also fetch subscription_type which was stored during order creation
        cursor.execute("SELECT id, user_id, amount, subscription_type, payment_status FROM payments WHERE razorpay_order_id = %s AND user_id = %s", (order_id, user_id))
        order_record = cursor.fetchone()

        if not order_record:
            flash('Payment order not found or does not belong to your account.', 'error')
            return redirect(url_for('onboarding'))

        # Important: Check if payment is already 'completed' to ensure idempotency
        if order_record['payment_status'] == 'completed':
            print(f"Payment for order {order_record['id']} already marked as completed. Idempotent verification.")
            flash(f'Payment for {order_record["subscription_type"].capitalize()} Plan already processed successfully!', 'info')
            # You can return a JSON with receipt details if needed, or redirect
            return render_template('payment_receipt.html', receipt={
                'user_id': g.username.get('username', 'N/A'),
                'transaction_id': payment_id,
                'plan_amount': order_record['amount'],
                'transaction_status': 'completed',
                'subscription_plan': order_record['subscription_type'],
                'transaction_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'), # Using current time for already completed
                'valid_till_date': 'Already active' # Placeholder
            }, redirect_url=url_for('onboarding'))


        # 2. Verify the payment signature (CRUCIAL SECURITY STEP)
        try:
            razorpay_client.utility.verify_payment_signature({
                'razorpay_order_id': order_id,
                'razorpay_payment_id': payment_id,
                'razorpay_signature': signature
            })
        except razorpay.errors.SignatureVerificationError as e:
            print(f"Signature verification failed for order {order_id}: {e}")
            cursor.execute(
                "UPDATE payments SET payment_status = %s, razorpay_payment_id = %s, razorpay_signature = %s, updated_at = %s, raw_razorpay_response = %s WHERE id = %s",
                ('failed', payment_id, signature, datetime.now(), json.dumps({"error": str(e), "message": "Signature mismatch"}), order_record['id'])
            )
            conn.commit()
            flash('Payment verification failed. Possible tampering detected.', 'error')
            return redirect(url_for('onboarding')) # Or a specific error page
        
        # 3. Fetch the payment details from Razorpay (recommended for double-check)
        # Note: This is an extra API call, but adds robustness
        payment_details_from_razorpay = razorpay_client.payment.fetch(payment_id)
        
        if (payment_details_from_razorpay['status'] == 'captured' and
            payment_details_from_razorpay['order_id'] == order_id and
            # Compare amounts in smallest unit (paise) from Razorpay with stored amount * 100
            payment_details_from_razorpay['amount'] == int(order_record['amount'] * 100)):
            
            # 4. Determine subscription duration based on stored plan_name
            plan_name_for_duration = order_record['subscription_type']
            plan_duration_days = plan_details.get(plan_name_for_duration, {}).get("plan_duration_days")

            if plan_duration_days is None:
                raise ValueError(f"Plan duration not found for plan: {plan_name_for_duration}")

            payment_date_db = datetime.fromtimestamp(payment_details_from_razorpay['created_at']) # Razorpay provides unix timestamp in seconds
            end_date_db = payment_date_db + timedelta(days=plan_duration_days)
            
            # 5. Update your database with successful payment status and Razorpay IDs
            # Update payments table
            cursor.execute(
                "UPDATE payments SET payment_status = %s, razorpay_payment_id = %s, razorpay_signature = %s, payment_date = %s, end_date = %s, updated_at = %s, raw_razorpay_response = %s WHERE id = %s",
                ('completed', payment_id, signature, payment_date_db, end_date_db, datetime.now(), json.dumps(payment_details_from_razorpay), order_record['id'])
            )
            
            # Update users table
            cursor.execute(
                "UPDATE users SET subscription_status = %s, end_date = %s WHERE id = %s",
                (plan_name_for_duration, end_date_db, user_id)
            )
            conn.commit()

            # Update session and g object (important for current request context)
            session['user_subscription'] = plan_name_for_duration
            g.user_subscription = plan_name_for_duration
            
            # Prepare receipt details for frontend
            receipt_details = {
                'user_id': g.username.get('username', 'N/A'),
                'transaction_id': payment_id, # Use Razorpay payment ID as transaction ID
                'plan_amount': order_record['amount'],
                'transaction_status': 'completed',
                'subscription_plan': plan_name_for_duration.capitalize(),
                'transaction_time': payment_date_db.strftime('%Y-%m-%d %H:%M:%S'),
                'valid_till_date': end_date_db.strftime('%Y-%m-%d %H:%M:%S')
            }

            flash(f'Successfully subscribed to {plan_name_for_duration.capitalize()} Plan!', 'success')
            return render_template('payment_receipt.html', receipt=receipt_details, redirect_url=url_for('onboarding'))
        else:
            # Payment status is not captured or mismatch in details from Razorpay fetch
            print(f"Payment status not captured or data mismatch for order {order_record['id']}. Razorpay status: {payment_details_from_razorpay.get('status')}")
            cursor.execute(
                "UPDATE payments SET payment_status = %s, razorpay_payment_id = %s, razorpay_signature = %s, updated_at = %s, raw_razorpay_response = %s WHERE id = %s",
                ('failed', payment_id, signature, datetime.now(), json.dumps(payment_details_from_razorpay), order_record['id'])
            )
            conn.commit()
            flash('Payment verification failed: Status mismatch or data integrity issue.', 'error')
            return redirect(url_for('onboarding'))

    except razorpay.errors.BadRequestError as e:
        print(f"Razorpay API Error during verification: {e}")
        flash(f'Payment gateway error during verification: {e}', 'error')
        return redirect(url_for('onboarding'))
    except Exception as e:
        print(f"Error verifying payment: {e}")
        conn.rollback() # Rollback any partial changes
        flash('An internal error occurred during payment verification.', 'error')
        return redirect(url_for('onboarding'))
    finally:
        if conn and conn.is_connected():
            conn.close()




# --- Payment Routes ---

@app.route('/subscribe_basic', methods=['GET', 'POST'])
@login_required # User must be logged in to subscribe
def subscribe_basic():
    """Handles basic plan subscription (Rs. 21/year)."""
    user_id = session['user_id']
    plan_name = "basic" # Changed to 'basic' for clarity
    plan_data = plan_details.get(plan_name)
    price = plan_data['amount']
    
    if request.method == 'POST':
        # Check if user is already subscribed to basic plan or a higher plan
        if g.user_subscription in ('basic', 'premium', 'elite'):
            return jsonify({
                'message': f'You are already subscribed to the {g.user_subscription.capitalize()} Plan. You cannot purchase a Basic Plan.',
                'already_subscribed': True, # New flag for frontend
                'redirect': url_for('onboarding') # Still redirect them eventually
            }), 200 # Return 200 as it's a successful check, not an error

        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.'}), 500
        try:
            cursor = conn.cursor()
            
            payment_date = datetime.now()
            end_date = payment_date + timedelta(days=plan_data.plan_duration_days) # Basic plan duration

            transaction_id = 'SIMULATED_TXN_' + uuid.uuid4().hex[:10]
            payment_status = 'completed' # Simulated as completed

            cursor.execute(
                "UPDATE users SET subscription_status = %s, end_date = %s WHERE id = %s",
                ('basic', end_date, user_id)
            )
            
            payment_id = str(uuid.uuid4())
            cursor.execute(
                "INSERT INTO payments (id, user_id, amount, subscription_type, payment_status, transaction_id, payment_date, end_date) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                (payment_id, user_id, price, 'basic', payment_status, transaction_id, payment_date, end_date)
            )
            conn.commit()

            # Log admin action for payment
            log_admin_action(
                admin_id=user_id, # Assuming the user themselves triggers this, or use a generic admin ID
                action_type='Subscription Update',
                description=f"User {session.get('username')} subscribed to Basic Plan. Transaction ID: {transaction_id}",
                target_id=user_id
            )

            # Update session and g.user_subscription immediately after successful payment
            session['user_subscription'] = 'basic'
            g.user_subscription = 'basic' # Update g for current request context
            return jsonify({
                'message': f'Successfully subscribed to Basic Plan for Rs. {price:.2f} / {plan_data['display_duration']}!',
                'redirect': url_for('onboarding'),
                'receipt': {
                    'user_id': g.username['username'], # Added user_id to receipt
                    'transaction_id': transaction_id,
                    'plan_amount': price,
                    'transaction_status': payment_status,
                    'subscription_plan': plan_name,
                    'transaction_time': payment_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'valid_till_date': end_date.strftime('%Y-%m-%d %H:%M:%S')
                }
            }), 200
        except mysql.connector.Error as err:
            print(f"Database error during basic subscription: {err}")
            conn.rollback()
            return jsonify({'message': 'Database error during subscription.'}), 500
        finally:
            if conn.is_connected():
                conn.close()
    
    return render_template('subscribe_basic.html', price=price, plan_name=plan_name, plan_duration_days=plan_data['plan_duration_days'], display_duration=plan_data['display_duration'])


@app.route('/subscribe_premium', methods=['GET', 'POST'])
@login_required # User must be logged in to subscribe
def subscribe_premium():
    """Handles premium plan subscription."""
    user_id = session['user_id']
    plan_name = "premium" # Changed to 'premium' for clarity
    plan_data = plan_details.get(plan_name)
    price = plan_data.get('amount')
    
    if request.method == 'POST':
        # Check if user is already subscribed to premium plan or a higher plan
        if g.user_subscription in ('premium', 'elite'):
            return jsonify({
                'message': f'You are already subscribed to the {g.user_subscription.capitalize()} Plan. You cannot purchase a Premium Plan.',
                'already_subscribed': True,
                'redirect': url_for('onboarding')
            }), 200

        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.'}), 500
        try:
            cursor = conn.cursor()
            
            payment_date = datetime.now() # Define payment_date for premium
            end_date = payment_date + timedelta(days=plan_data.plan_duration_days) # Premium plan is for 1 year

            transaction_id = 'SIMULATED_TXN_' + uuid.uuid4().hex[:10]
            payment_status = 'completed' # Simulated as completed

            cursor.execute(
                "UPDATE users SET subscription_status = %s, end_date = %s WHERE id = %s",
                ('premium', end_date, user_id)
            )

            payment_id = str(uuid.uuid4())
            # Changed 'status' to 'payment_status' to match database schema
            cursor.execute(
                "INSERT INTO payments (id, user_id, amount, subscription_type, payment_status, transaction_id, payment_date, end_date) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                (payment_id, user_id, price, 'premium', payment_status, transaction_id, payment_date, end_date)
            )
            conn.commit()
            # Update session and g.user_subscription immediately after successful payment
            session['user_subscription'] = 'premium'
            g.user_subscription = 'premium' # Update g for current request context
            return jsonify({
                'message': f'Successfully subscribed to Premium Plan for Rs. {price:.2f} /{plan_data['display_duration']}!',
                'redirect': url_for('onboarding'),
                'receipt': { # Added receipt details for premium
                    'user_id': g.username['username'], # Added user_id to receipt
                    'transaction_id': transaction_id,
                    'plan_amount': price,
                    'transaction_status': payment_status,
                    'subscription_plan': plan_name,
                    'transaction_time': payment_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'valid_till_date': end_date.strftime('%Y-%m-%d %H:%M:%S')
                }
            }), 200
        except mysql.connector.Error as err:
            print(f"Database error during premium subscription: {err}")
            conn.rollback()
            return jsonify({'message': 'Database error during subscription.'}), 500
        finally:
            if conn.is_connected():
                conn.close()
    
    return render_template('subscribe_premium.html', price=price, plan_name=plan_name, plan_duration_days=plan_data['plan_duration_days'], display_duration=plan_data['display_duration'])

@app.route('/subscribe_elite', methods=['GET', 'POST'])
@login_required # User must be logged in to subscribe
def subscribe_elite():
    """Handles elite plan subscription (Rs. 151 One-time)."""
    user_id = session['user_id']
    plan_name = "elite" # Changed to 'elite' for clarity
    plan_data = plan_details.get(plan_name)
    price = plan_data['amount']

    if request.method == 'POST':
        # Check if user is already subscribed to elite plan
        if g.user_subscription == 'elite':
            return jsonify({
                'message': 'You are already subscribed to the Elite Plan. You cannot purchase it again.',
                'already_subscribed': True,
                'redirect': url_for('onboarding')
            }), 200

        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.'}), 500
        try:
            cursor = conn.cursor()
            
            payment_date = datetime.now() # Define payment_date for elite
            # Elite is one-time, so end_date can be NULL or a very far future date
            end_date = payment_date + timedelta(days=plan_data.plan_duration_days)

            transaction_id = 'SIMULATED_TXN_' + uuid.uuid4().hex[:10]
            payment_status = 'completed' # Simulated as completed

            cursor.execute(
                "UPDATE users SET subscription_status = %s, end_date = %s WHERE id = %s",
                ('elite', end_date, user_id) # Set subscription status to 'elite'
            )

            payment_id = str(uuid.uuid4())
            # Changed 'status' to 'payment_status' to match database schema
            cursor.execute(
                "INSERT INTO payments (id, user_id, amount, subscription_type, payment_status, transaction_id, payment_date, end_date) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
                (payment_id, user_id, price, 'elite', payment_status, transaction_id, payment_date, end_date)
            )
            conn.commit()
            # Update session and g.user_subscription immediately after successful payment
            session['user_subscription'] = 'elite'
            g.user_subscription = 'elite' # Update g for current request context
            return jsonify({
                'message': f'Successfully subscribed to Elite Plan for Rs. {price:.2f} / {plan_data['display_duration']}!',
                'redirect': url_for('onboarding'),
                'receipt': { # Added receipt details for elite
                    'user_id': g.username['username'], # Added user_id to receipt
                    'transaction_id': transaction_id,
                    'plan_amount': price,
                    'transaction_status': payment_status,
                    'subscription_plan': plan_name,
                    'transaction_time': payment_date.strftime('%Y-%m-%d %H:%M:%S'),
                    'valid_till_date': end_date.strftime('%Y-%m-%d %H:%M:%S')
                }
            }), 200
        except mysql.connector.Error as err:
            print(f"Database error during elite subscription: {err}")
            conn.rollback()
            return jsonify({'message': 'Database error during subscription.'}), 500
        finally:
            if conn.is_connected():
                conn.close()
    
    return render_template('subscribe_elite.html', price=price, plan_name=plan_name, plan_duration_days=plan_data['plan_duration_days'], display_duration=plan_data['display_duration'])






# Moved allowed_file definition here to ensure ALLOWED_EXTENSIONS is defined
def allowed_file(filename, allowed_extensions_set):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions_set

@app.route('/upload_profile_photo', methods=['POST'])
@login_required
def upload_profile_photo():
    user_id = session['user_id']

    # Check if user is Elite
    if g.user_subscription != 'elite':
        return jsonify({'message': 'Profile photo upload is an Elite feature. Please upgrade your plan.'}), 403

    if 'profile_photo' not in request.files:
        return jsonify({'message': 'No file part'}), 400
    
    file = request.files['profile_photo']
    
    if file.filename == '':
        return jsonify({'message': 'No selected file'}), 400
    
    # Pass ALLOWED_EXTENSIONS to allowed_file
    if file and allowed_file(file.filename, ALLOWED_EXTENSIONS):
        # Check file size
        file.seek(0, os.SEEK_END) # Move cursor to end of file
        file_size_kb = file.tell() / 1024 # Get size in KB
        file.seek(0) # Reset cursor to beginning of file
        
        if not (MIN_FILE_SIZE_KB <= file_size_kb <= MAX_FILE_SIZE_KB):
            return jsonify({'message': f'File size must be between {MIN_FILE_SIZE_KB} KB and {MAX_FILE_SIZE_KB} KB.'}), 400

        filename = secure_filename(file.filename)
        # Generate a unique filename to prevent collisions
        unique_filename = f"{uuid.uuid4().hex}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
        
        conn = get_db_connection()
        if not conn:
            return jsonify({'message': 'Database connection error.'}), 500
        
        cursor = conn.cursor(dictionary=True)
        try:
            # Fetch current portfolio data
            cursor.execute("SELECT current_data FROM portfolios WHERE user_id = %s", (user_id,))
            result = cursor.fetchone()
            
            portfolio_data = {}
            if result and result['current_data']:
                portfolio_data = json.loads(result['current_data'])
            
            # Get current photo URL and revisions list
            current_photo_url = portfolio_data.get('profile_photo_url', '')
            profile_photo_revisions = portfolio_data.get('profile_photo_revisions', [])

            # Add current photo to revisions if it exists and is a valid URL
            if current_photo_url and current_photo_url.startswith(url_for('static', filename='profile_photos/')):
                # Extract just the filename from the URL for storage in revisions
                old_filename = os.path.basename(current_photo_url)
                profile_photo_revisions.append(old_filename)
            
            # Keep only the last 5 revisions (plus the current one, which will replace the old current_photo_url)
            # So, the list should contain up to 5 old filenames
            while len(profile_photo_revisions) > 5:
                oldest_filename_to_delete = profile_photo_revisions.pop(0) # Remove oldest
                oldest_filepath = os.path.join(app.config['UPLOAD_FOLDER'], oldest_filename_to_delete)
                if os.path.exists(oldest_filepath):
                    try:
                        os.remove(oldest_filepath)
                        print(f"Deleted old profile photo: {oldest_filepath}")
                    except OSError as e:
                        print(f"Error deleting old profile photo {oldest_filepath}: {e}")

            # Save the new file
            file.save(filepath)
            
            # Update the profile_photo_url to the new image's URL
            portfolio_data['profile_photo_url'] = url_for('static', filename=f'profile_photos/{unique_filename}')
            portfolio_data['profile_photo_revisions'] = profile_photo_revisions # Save updated revisions list
            
            updated_data = json.dumps(portfolio_data)
            
            cursor.execute(
                "UPDATE portfolios SET current_data = %s, updated_at = %s WHERE user_id = %s",
                (updated_data, datetime.now().strftime('%Y-%m-%d %H:%M:%S'), user_id)
            )
            conn.commit()
            
            return jsonify({'message': 'Profile photo uploaded and saved successfully!', 'profile_photo_url': portfolio_data['profile_photo_url']}), 200
        except mysql.connector.Error as err:
            print(f"Database error updating portfolio with photo URL: {err}")
            conn.rollback()
            return jsonify({'message': 'Database error saving photo URL.'}), 500
        except Exception as e:
            print(f"Error saving file or processing: {e}")
            return jsonify({'message': 'Error saving file or processing.'}), 500
        finally:
            if conn.is_connected():
                conn.close()
    else:
        return jsonify({'message': 'File type not allowed'}), 400


@app.route('/download_portfolio_pdf/<username_slug>')
def download_portfolio_pdf(username_slug):
    """Generates and serves a PDF of the user's portfolio."""
    conn = get_db_connection()
    if not conn:
        return "Database connection error.", 500

    cursor = conn.cursor(dictionary=True)
    try:
        # Get the owner's subscription status and user_id for the given slug
        cursor.execute("""
            SELECT u.id as owner_user_id, u.subscription_status, p.current_data, u.username
            FROM users u
            JOIN portfolios p ON u.id = p.user_id
            WHERE p.unique_url_slug = %s
        """, (username_slug,))
        owner_info = cursor.fetchone()

        if not owner_info:
            return "Portfolio not found.", 404
        
        owner_user_id = owner_info['owner_user_id']
        owner_subscription_status = owner_info['subscription_status']
        print('owner_subscription_status: ',owner_subscription_status)
        portfolio_data = json.loads(owner_info['current_data'])
        username_for_pdf = owner_info['username']
        profile_photo_url = portfolio_data.get('profile_photo_url', '') # Get profile photo URL
        

        # Determine if the *current viewer* is allowed to download
        is_owner = False
        # Use a try-except block to safely access g.user and its attributes
        try:
            if g.username and isinstance(g.username, dict):
                #print('\ng.username = ',g.username['id'],'\n')
                is_owner = (g.username.get('id') == owner_user_id)
        except AttributeError:
            # If g.username somehow doesn't have a 'username' attribute or is not a dict,
            # treat it as if no user is logged in for this check.
            print("Warning: g.username attribute error in download_portfolio_pdf. Treating as unauthenticated.")
            # No need to set g.user_subscription here, as load_user_data handles it for subsequent requests
            # and the current g.user_subscription will be 'free' if not logged in.


        allowed_to_download = False

        # Rule 1: If owner is elite, anyone can download
        if owner_subscription_status == 'elite':
            allowed_to_download = True
        # Rule 2: If viewer is premium AND is the owner, they can download
        elif g.user_subscription == 'premium' and is_owner:
            allowed_to_download = True

        print(g.username)
        if not allowed_to_download:
            # Provide specific messages based on why they can't download
            if not g.username: # If g.user is None, means not logged in
                flash(json.dumps({
                        'message': "Login Required! Without login only Elite users can download.",
                        'action': 'redirect',
                        'url': '#',
                        'button_text': 'Login Now'
                        }), "warning")
                return redirect(url_for('login', next=request.url)) # Prompt login
            elif (g.user_subscription == 'free' or g.user_subscription == 'basic') and is_owner:
                flash(json.dumps({
                        'message': "Upgrade! Please subscribe to access download features.",
                        'action': 'redirect',
                        'url': '#',
                        'button_text': 'Upgrade Now'
                        }), "warning")
                return render_template('upgrade_error.html', plan_detail=plan_details, username=g.username, user_subscription=g.user_subscription, message="PDF download is a Premium or Elite feature. Please upgrade your plan.", error_code=403), 403
            elif g.user_subscription == 'premium'and not is_owner:
                flash(json.dumps({
                        'message': "Upgrade! Please subscribe to access download features.",
                        'action': 'redirect',
                        'url': '#',
                        'button_text': 'Upgrade Now'
                        }), "warning")
                return render_template('upgrade_error.html', plan_detail=plan_details, username=g.username, user_subscription=g.user_subscription, message="PDF download is a Premium or Elite feature. Please upgrade your plan.", error_code=403), 403
            else: # This covers cases where viewer is premium but not owner, or other edge cases not explicitly allowed
                return render_template('error.html', message="You do not have sufficient privileges to download this specific portfolio's PDF.", error_code=403), 403

        
        # --- PDF Generation Logic using WeasyPrint (Requires installation: pip install WeasyPrint) ---
        # Add profile photo to HTML content
        profile_photo_html = ""
        if profile_photo_url:
            profile_photo_html = f'<img src="{profile_photo_url}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; margin-bottom: 15px;">'

        html_content_for_pdf = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>{portfolio_data.get('personal', {}).get('name', 'Portfolio')}</title>
            <style>
                body {{ font-family: 'Helvetica Neue', Arial, sans-serif; margin: 0 40px 40px 40px; line-height: 1.4; color: #333; }}
                h1, h2, h3 {{ color: #0056b3; margin-bottom: 5px; }}
                h1 {{ text-align: center; font-size: 1.8em; margin: 30px auto 20px 100px;}}
                h2 {{ border-bottom: 2px solid #eee; padding-bottom: 5px; margin-top: 5px; font-size: 1.5em; }}
                h3 {{ font-size: 1.0em; margin-top: 3px; color:black;}}
                .section {{ margin-bottom: 25px; }}
                ul {{ list-style-type: none; padding: 0; }}
                li {{ margin-bottom: 5px; }}
                /*.item-card {{ background-color: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 15px; margin-bottom: 15px; }}*/
                .item-card {{ padding: 3px; }}
                .item-card p {{ margin: 3px 0; }}
                .contact-info p {{ margin-bottom: 3px; }}
                a {{ color: #007bff; text-decoration: none; }}
                a:hover {{ text-decoration: underline; }}
                .header-info {{ text-align: center; margin-bottom: 30px; }}
                .header-info p {{ margin: 3px 0 3px 100px; font-size: 1.1em;}}
                .print-button{{position:absolute; background-color: greenyellow; border-radius: 10px; margin: 30px 0 0 87%; cursor: pointer; padding:5px;}}
                .print-button:hover{{ background-color: black; color: white;}}
                .profile_photo{{position:absolute;}}
                .profile_photo img{{min-width:165px; min-height:185px;}}
            </style>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
        </head>
        <body>
            <button type="button" class="print-button" id="printResumeBtn"><i class="fas fa-print"></i> Print Resume</button>
            
            <div class="header-info">
                <div class="profile_photo">{profile_photo_html if owner_subscription_status == 'elite' else ''}</div>
                <div class="blank">&nbsp;</div>
                <h1>{portfolio_data.get('personal', {}).get('name', 'User')}'s Portfolio</h1>
                <p><strong>{portfolio_data.get('personal', {}).get('headline', 'Professional Portfolio')}</strong></p>
                <p>Email: {portfolio_data.get('personal', {}).get('email', 'N/A')}</p>
            </div>

            <div class="section">
                <h2>About Me</h2>
                <p>{portfolio_data.get('about_me', 'No information provided.')}</p>
            </div>

            <div class="section">
                <h2>Experience</h2>
                {"".join(f'''
                <div class="item-card">
                    <h3>{exp.get('title', '')} at {exp.get('company', '')}</h3>
                    <p><em>{exp.get('duration', '')}</em></p>
                    <p>{exp.get('description', '')}</p>
                </div>
                ''' for exp in portfolio_data.get('experience', []))}
                {"" if portfolio_data.get('experience') else "<p>No experience listed.</p>"}
            </div>

            <div class="section">
                <h2>Education</h2>
                {"".join(f'''
                <div class="item-card">
                    <h3>{edu.get('degree', '')}</h3>
                    <p>{edu.get('institution', '')}</p>
                    <p><em>{edu.get('duration', '')}</em></p>
                </div>
                ''' for edu in portfolio_data.get('education', []))}
                {"" if portfolio_data.get('education') else "<p>No education listed.</p>"}
            </div>

            <div class="section">
                <h2>Skills</h2>
                <ul>
                    {"".join(f"<li>{skill.get('name', '')}</li>" for skill in portfolio_data.get('skills', []))}
                </ul>
                {"" if portfolio_data.get('skills') else "<p>No skills listed.</p>"}
            </div>

            <div class="section">
                <h2>Projects</h2>
                {"".join(f'''
                <div class="item-card">
                    <h3>{proj.get('title', '')}</h3>
                    <p>{proj.get('description', '')}</p>
                    <p><strong>Technologies:</strong> {proj.get('technologies', 'N/A')}</p>
                    <p><strong>Link:</strong> <a href="{proj.get('link', '#')}">{proj.get('link', 'N/A')}</a></p>
                </div>
                ''' for proj in portfolio_data.get('projects', []))}
                {"" if portfolio_data.get('projects') else "<p>No projects listed.</p>"}
            </div>

            <div class="section contact-info">
                <h2>Contact</h2>
                <p><strong>Email:</strong> {portfolio_data.get('contact', {}).get('email', 'N/A')}</p>
                <p><strong>Phone:</strong> {portfolio_data.get('contact', {}).get('phone', 'N/A')}</p>
                <p><strong>LinkedIn:</strong> <a href="{portfolio_data.get('contact', {}).get('linkedin', '#')}">{portfolio_data.get('contact', {}).get('linkedin', 'N/A')}</a></p>
                <p><strong>GitHub:</strong> <a href="{portfolio_data.get('contact', {}).get('github', '#')}">{portfolio_data.get('contact', {}).get('github', 'N/A')}</a></p>
            </div>
            <script>
                const printResumeBtn = document.getElementById('printResumeBtn');
                printResumeBtn.addEventListener('click', () => {{
                    window.print();
                }});
            </script>
        </body>
        </html>
        """
        
        """# --- Uncomment the following block if WeasyPrint is installed and configured ---
        from flask import send_file
        html = HTML(string=html_content_for_pdf)
        pdf_bytes = html.write_pdf() # You can add stylesheets=[CSS(string="")] for more control
        
        return send_file(BytesIO(pdf_bytes), mimetype='application/pdf', as_attachment=True, download_name=f"{username_slug}_portfolio.pdf")
        
        # --- Placeholder/Debug output if WeasyPrint is not used ---
        return f"PDF generation for {username_slug}'s portfolio (premium feature) is under construction. Please install WeasyPrint for full functionality. HTML content that would be converted:\n\n{html_content_for_pdf}", 200
        """

        return f"\n{html_content_for_pdf}", 200
        
    except mysql.connector.Error as err:
        print(f"Database error during PDF generation check: {err}")
        return "Database error.", 500
    finally:
        cursor.close()
        conn.close()



# --- Admin Panel Routes ---
@app.route('/admin')
@admin_required
def admin_dashboard():
    """Renders the main admin dashboard page."""
    conn = get_db_connection()
    stats = {}
    if conn:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT COUNT(*) AS total_users FROM users")
            stats['total_users'] = cursor.fetchone()['total_users']

            cursor.execute("SELECT COUNT(*) AS total_portfolios FROM portfolios")
            stats['total_portfolios'] = cursor.fetchone()['total_portfolios']

            cursor.execute("SELECT COUNT(*) AS pending_feedback FROM user_feedback WHERE is_approved = FALSE")
            stats['pending_feedback'] = cursor.fetchone()['pending_feedback']

            cursor.execute("SELECT COUNT(*) AS free_users FROM users WHERE subscription_status = 'free'")
            stats['free_users'] = cursor.fetchone()['free_users']

            cursor.execute("SELECT COUNT(*) AS basic_users FROM users WHERE subscription_status = 'basic'")
            stats['basic_users'] = cursor.fetchone()['basic_users']

            cursor.execute("SELECT COUNT(*) AS premium_users FROM users WHERE subscription_status = 'premium'")
            stats['premium_users'] = cursor.fetchone()['premium_users']

            cursor.execute("SELECT COUNT(*) AS elite_users FROM users WHERE subscription_status = 'elite'") # New: Elite users count
            stats['elite_users'] = cursor.fetchone()['elite_users']

        except mysql.connector.Error as err:
            print(f"Error fetching admin dashboard stats: {err}")
            stats = {}
        finally:
            cursor.close()
            conn.close()
    return render_template('admin_dashboard.html', stats=stats)





@app.route('/admin/users')
@admin_required
def admin_users_page():
    """Renders the user management page."""
    conn = get_db_connection()
    users = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT id, username, email, subscription_status, is_admin, created_at FROM users ORDER BY created_at DESC")
            users = cursor.fetchall()
            for user in users:
                user['created_at'] = user['created_at'].strftime('%Y-%m-%d %H:%M:%S')
        except mysql.connector.Error as err:
            print(f"Error fetching users for admin panel: {err}")
        finally:
            cursor.close()
            conn.close()
    return render_template('admin_users.html', users=users)

@app.route('/admin/users/toggle_admin/<user_id>', methods=['POST'])
@admin_required
def toggle_admin_status(user_id):
    """Toggles the admin status of a user."""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'message': 'Database connection error.'}), 500
    cursor = conn.cursor()
    try:
        if user_id == session['user_id']:
            return jsonify({'message': 'You cannot change your own admin status.'}), 403

        cursor.execute("SELECT is_admin FROM users WHERE id = %s", (user_id,))
        current_status = cursor.fetchone()
        if not current_status:
            return jsonify({'message': 'User not found.'}), 404

        new_status = not current_status[0]
        cursor.execute("UPDATE users SET is_admin = %s WHERE id = %s", (new_status, user_id))
        conn.commit()
        log_admin_action(session['user_id'], 'Toggle Admin Status', f'Toggled admin status for user ID: {user_id} to {new_status}', user_id)
        return jsonify({'message': 'Admin status updated successfully!', 'new_status': new_status}), 200
    except mysql.connector.Error as err:
        print(f"Error toggling admin status: {err}")
        return jsonify({'message': 'Error toggling admin status.'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/admin/users/update_subscription/<user_id>', methods=['POST'])
@admin_required
def update_subscription_status(user_id):
    """Updates the subscription status of a user to a specific value."""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'message': 'Database connection error.'}), 500
    cursor = conn.cursor()
    try:
        data = request.get_json()
        new_status = data.get('new_status')

        if new_status not in ['free', 'basic', 'premium', 'elite']:
            return jsonify({'message': 'Invalid subscription status provided.'}), 400

        cursor.execute("UPDATE users SET subscription_status = %s WHERE id = %s", (new_status, user_id))
        conn.commit()
        log_admin_action(session['user_id'], 'Update Subscription', f'Set subscription for user ID: {user_id} to {new_status}', user_id)
        return jsonify({'message': 'Subscription status updated successfully!', 'new_status': new_status}), 200
    except mysql.connector.Error as err:
        print(f"Error updating subscription status: {err}")
        return jsonify({'message': 'Error updating subscription status.'}), 500
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        return jsonify({'message': 'An unexpected error occurred.'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/admin/users/delete/<user_id>', methods=['POST'])
@admin_required
def delete_user(user_id):
    """Deletes a user and their associated data (portfolios, revisions, payments, feedback)."""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'message': 'Database connection error.'}), 500
    cursor = conn.cursor()
    try:
        if user_id == session['user_id']:
            return jsonify({'message': 'You cannot delete your own account.'}), 403

        cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
        conn.commit()
        log_admin_action(session['user_id'], 'Delete User', f'Deleted user ID: {user_id}', user_id)
        return jsonify({'message': 'User deleted successfully!'}), 200
    except mysql.connector.Error as err:
        print(f"Error deleting user: {err}")
        return jsonify({'message': 'Error deleting user.'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/admin/portfolios')
@admin_required
def admin_portfolios_page():
    """Renders the portfolio management page."""
    conn = get_db_connection()
    portfolios = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("""
                SELECT p.id, u.username, p.unique_url_slug, p.created_at, p.updated_at, p.current_data
                FROM portfolios p
                JOIN users u ON p.user_id = u.id
                ORDER BY p.created_at DESC
            """)
            portfolios_db = cursor.fetchall()
            for p in portfolios_db:
                data = json.loads(p['current_data']) if p['current_data'] else {}
                p['summary'] = data.get('personal', {}).get('headline', 'No Headline')
                p['created_at'] = p['created_at'].strftime('%Y-%m-%d %H:%M:%S')
                p['updated_at'] = p['updated_at'].strftime('%Y-%m-%d %H:%M:%S')
                portfolios.append(p)
        except mysql.connector.Error as err:
            print(f"Error fetching portfolios for admin panel: {err}")
        finally:
            cursor.close()
            conn.close()
    return render_template('admin_portfolios.html', portfolios=portfolios)

@app.route('/admin/portfolios/delete/<portfolio_id>', methods=['POST'])
@admin_required
def delete_portfolio(portfolio_id):
    """Deletes a specific portfolio."""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'message': 'Database connection error.'}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM portfolios WHERE id = %s", (portfolio_id,))
        conn.commit()
        log_admin_action(session['user_id'], 'Delete Portfolio', f'Deleted portfolio ID: {portfolio_id}', portfolio_id)
        return jsonify({'message': 'Portfolio deleted successfully!'}), 200
    except mysql.connector.Error as err:
        print(f"Error deleting portfolio: {err}")
        return jsonify({'message': 'Error deleting portfolio.'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/admin/feedback')
@admin_required
def admin_feedback_page():
    """Renders the feedback management page."""
    conn = get_db_connection()
    feedback = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT id, user_id, reviewer_name, rating, feedback_text, is_approved, created_at FROM user_feedback ORDER BY created_at DESC")
            feedback_db = cursor.fetchall()
            for fb in feedback_db:
                fb['created_at'] = fb['created_at'].strftime('%Y-%m-%d %H:%M:%S')
                feedback.append(fb)
        except mysql.connector.Error as err:
            print(f"Error fetching feedback for admin panel: {err}")
        finally:
            cursor.close()
            conn.close()
    return render_template('admin_feedback.html', feedback=feedback)

@app.route('/admin/feedback/approve/<feedback_id>', methods=['POST'])
@admin_required
def approve_feedback(feedback_id):
    """Approves a user feedback for public display."""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'message': 'Database connection error.'}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE user_feedback SET is_approved = TRUE WHERE id = %s", (feedback_id,))
        conn.commit()
        log_admin_action(session['user_id'], 'Approve Feedback', f'Approved feedback ID: {feedback_id}', feedback_id)
        return jsonify({'message': 'Feedback approved successfully!'}), 200
    except mysql.connector.Error as err:
        print(f"Error approving feedback: {err}")
        return jsonify({'message': 'Error approving feedback.'}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/admin/feedback/delete/<feedback_id>', methods=['POST'])
@admin_required
def delete_feedback(feedback_id):
    """Deletes a user feedback entry."""
    conn = get_db_connection()
    if conn is None:
        return jsonify({'message': 'Database connection error.'}), 500
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM user_feedback WHERE id = %s", (feedback_id,))
        conn.commit()
        log_admin_action(session['user_id'], 'Delete Feedback', f'Deleted feedback ID: {feedback_id}', feedback_id)
        return jsonify({'message': 'Feedback deleted successfully!'}), 200
    except mysql.connector.Error as err:
        print(f"Error deleting feedback: {err}")
        return jsonify({'message': 'Error deleting feedback.'}), 500
    finally:
        cursor.close()
        conn.close()

# New Admin Payments Dashboard Route
@app.route('/admin/payments')
@admin_required
def admin_payments_page():
    """Renders the payments management page for administrators."""
    conn = get_db_connection()
    payments = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        try:
            # Note: Changed 'p.status' to 'p.payment_status' to match your schema
            cursor.execute("""
                SELECT p.id, u.username, p.subscription_type, p.amount, p.payment_date, COALESCE(p.razorpay_payment_id, p.transaction_id) AS transaction_id, p.payment_status, p.end_date
                FROM payments p
                JOIN users u ON p.user_id = u.id
                ORDER BY p.payment_date DESC
            """)
            payments_db = cursor.fetchall()
            for pay in payments_db:
                # Format datetime objects for display
                pay['payment_date'] = pay['payment_date'].strftime('%Y-%m-%d %H:%M:%S')
                if pay['end_date']:
                    pay['end_date'] = pay['end_date'].strftime('%Y-%m-%d %H:%M:%S')
                payments.append(pay)
        except mysql.connector.Error as err:
            print(f"Error fetching payments for admin panel: {err}")
        finally:
            cursor.close()
            conn.close()
    return render_template('admin_payments.html', payments=payments)

@app.route('/admin/logs')
@admin_required
def admin_logs_page():
    """Renders the admin logs page."""
    conn = get_db_connection()
    logs = []
    if conn:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("""
                SELECT al.id, u.username AS admin_username, al.action_type, al.description, al.target_id, al.timestamp
                FROM admin_logs al
                JOIN users u ON al.admin_id = u.id
                ORDER BY al.timestamp DESC
            """)
            logs_db = cursor.fetchall()
            for log in logs_db:
                log['timestamp'] = log['timestamp'].strftime('%Y-%m-%d %H:%M:%S')
                logs.append(log)
        except mysql.connector.Error as err:
            print(f"Error fetching admin logs: {err}")
        finally:
            cursor.close()
            conn.close()
    return render_template('admin_logs.html', logs=logs)

@app.route('/submit_contact', methods=['POST'])
def submit_contact():
    if request.method == 'POST':
        name = request.form.get('name')
        email = request.form.get('email')
        message = request.form.get('message')

        print("Received contact form data:", request.form)
        print(f"Name: {name}, Email: {email}, Message: {message}")

        # --- Store the contact data in a text file ---
        try:
            with open("contact_submissions.txt", "a") as f:
                f.write(f"Timestamp: {datetime.now().isoformat()}\n")
                f.write(f"Name: {name}\n")
                f.write(f"Email: {email}\n")
                f.write(f"Message: {message}\n")
                f.write("-" * 30 + "\n")
                return jsonify({"message": "Contact message received successfully!"}), 200
        except Exception as e:
            print(f"Error writing to contact_submissions.txt: {e}")
            return jsonify({"message": "Failed to save contact message."}), 500
    else:
        return jsonify({'error': 'Method not allowed'}), 405

# Error handler for 404 (Not Found)
@app.errorhandler(404)
def page_not_found(e):
    return render_template('error.html', message="Page Not Found", error_code=404), 404

# Error handler for 500 (Internal Server Error)
@app.errorhandler(500)
def internal_server_error(e):
    return render_template('error.html', message="Internal Server Error", error_code=500), 500


if __name__ == '__main__':
    app.run(
            host='0.0.0.0',
            port=5000,
            debug=True
        )

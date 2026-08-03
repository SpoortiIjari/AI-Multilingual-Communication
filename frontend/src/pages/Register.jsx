import "./Register.css";

function Register() {
    return (
        <div className="login-container">
            <div className="login-card">
                <h2>Create Account</h2>

                <input
                    type="text"
                    placeholder="Full Name"
                />

                <input
                    type="email"
                    placeholder="Email"
                />

                <input
                    type="password"
                    placeholder="Password"
                />

                <select>
                    <option>Select Role</option>
                    <option>Admin</option>
                    <option>Campaign Manager</option>
                    <option>Communication Team</option>
                </select>

                <button>Register</button>
            </div>
        </div>
    );
}

export default Register;
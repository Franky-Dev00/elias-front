import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { userService } from '../../services/userService';
import './UserForm.css';

const UserForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    mail: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    role: ''
  });

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadInitialData();
  }, [id]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const rolesData = await userService.getAvailableRoles();
      setRoles(rolesData);

      if (isEditing) {
        const user = await userService.getUser(id);
        setFormData({
          mail: user.mail,
          password: '',
          confirmPassword: '',
          full_name: user.full_name,
          role: user.role
        });
      }
    } catch (err) {
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validaciones
    if (!isEditing && !formData.password) {
      setError('La contraseña es obligatoria');
      setLoading(false);
      return;
    }

    if (formData.password && formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    try {
      const userData = {
        mail: formData.mail,
        full_name: formData.full_name,
        role: formData.role
      };

      if (formData.password) {
        userData.password = formData.password;
      }

      if (isEditing) {
        await userService.updateUser(id, userData);
        setSuccess('Usuario actualizado exitosamente');
      } else {
        await userService.createUser(userData);
        setSuccess('Usuario creado exitosamente');
      }

      setTimeout(() => {
        navigate('/admin/users');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar el usuario');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <div className="user-form-loading">
        <div>Cargando datos del usuario...</div>
      </div>
    );
  }

  return (
    <div className="user-form">
      <div className="form-header">
        <h1>{isEditing ? '✏️ Editar Usuario' : '👤 Nuevo Usuario'}</h1>
        <p>{isEditing ? 'Actualiza la información del usuario' : 'Completa los datos para crear un nuevo usuario'}</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success} Redirigiendo...</div>}

      <form onSubmit={handleSubmit} className="form-container">
        <div className="form-section">
          <h3>Información del Usuario</h3>
          
          <div className="form-group">
            <label htmlFor="full_name">Nombre Completo *</label>
            <input
              type="text"
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleInputChange}
              placeholder="Juan Pérez González"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="mail">Email *</label>
            <input
              type="email"
              id="mail"
              name="mail"
              value={formData.mail}
              onChange={handleInputChange}
              placeholder="usuario@clinica.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Rol *</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              required
            >
              <option value="">Seleccionar rol...</option>
              {roles.map(role => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-section">
          <h3>{isEditing ? 'Cambiar Contraseña (Opcional)' : 'Contraseña *'}</h3>
          
          <div className="form-group">
            <label htmlFor="password">
              {isEditing ? 'Nueva Contraseña' : 'Contraseña *'}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Mínimo 6 caracteres"
              required={!isEditing}
              minLength="6"
            />
            <small>Mínimo 6 caracteres</small>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              Confirmar Contraseña {!isEditing && '*'}
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Repite la contraseña"
              required={!isEditing || formData.password !== ''}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/admin/users')}
            className="btn btn-secondary"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Guardando...' : isEditing ? 'Actualizar Usuario' : 'Crear Usuario'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;
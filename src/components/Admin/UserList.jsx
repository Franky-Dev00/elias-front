import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../../services/userService';
import './UserList.css';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersData, statsData] = await Promise.all([
        userService.getUsers(),
        userService.getUsersStats()
      ]);
      setUsers(usersData);
      setStats(statsData);
    } catch (err) {
      setError('Error al cargar los usuarios');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.mail.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !filterRole || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role) => {
    const roleConfig = {
      'administrador': { label: 'Administrador', class: 'role-admin' },
      'medico': { label: 'Médico', class: 'role-doctor' },
      'tecnico': { label: 'Técnico', class: 'role-tech' },
      'administrativo': { label: 'Administrativo', class: 'role-administrative' }
    };
    const config = roleConfig[role] || { label: role, class: '' };
    return <span className={`role-badge ${config.class}`}>{config.label}</span>;
  };

  const handleDelete = async () => {
    if (!deleteModal) return;

    try {
      await userService.deleteUser(deleteModal.id);
      setUsers(users.filter(u => u.id !== deleteModal.id));
      setDeleteModal(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Error al eliminar el usuario');
      setDeleteModal(null);
    }
  };

  if (loading) {
    return (
      <div className="user-list-loading">
        <div>Cargando usuarios...</div>
      </div>
    );
  }

  return (
    <div className="user-list">
      <div className="user-list-header">
        <div className="header-title">
          <h1>⚙️ Administración de Usuarios</h1>
          <p>Gestiona los usuarios del sistema</p>
        </div>
        <button
          onClick={() => navigate('/admin/users/new')}
          className="btn btn-primary"
        >
          + Nuevo Usuario
        </button>
      </div>

      {/* Estadísticas */}
      {stats && (
        <div className="users-stats">
          <div className="stat-card">
            <span className="stat-number">{stats.total_users}</span>
            <span className="stat-label">Total Usuarios</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.role_distribution?.administrador || 0}</span>
            <span className="stat-label">Administradores</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.role_distribution?.medico || 0}</span>
            <span className="stat-label">Médicos</span>
          </div>
          <div className="stat-card">
            <span className="stat-number">{stats.recent_users || 0}</span>
            <span className="stat-label">Nuevos (7 días)</span>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="users-toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>

        <div className="filter-box">
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="">Todos los roles</option>
            <option value="administrador">Administrador</option>
            <option value="medico">Médico</option>
            <option value="tecnico">Técnico</option>
            <option value="administrativo">Administrativo</option>
          </select>
        </div>

        <div className="users-count">
          Mostrando: <strong>{filteredUsers.length}</strong> de {users.length}
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={loadData} className="retry-btn">Reintentar</button>
        </div>
      )}

      {/* Lista de usuarios */}
      <div className="users-grid">
        {filteredUsers.length === 0 ? (
          <div className="no-users">
            {searchTerm || filterRole ? 
              'No se encontraron usuarios con esos criterios' : 
              'No hay usuarios registrados'
            }
          </div>
        ) : (
          filteredUsers.map(user => (
            <div key={user.id} className="user-card">
              <div className="user-header">
                <div className="user-info">
                  <h3>{user.full_name}</h3>
                  {getRoleBadge(user.role)}
                </div>
              </div>

              <div className="user-details">
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.mail}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Registrado:</span>
                  <span className="detail-value">
                    {new Date(user.created_at).toLocaleDateString('es-ES')}
                  </span>
                </div>
              </div>

              <div className="user-actions">
                <button
                  onClick={() => navigate(`/admin/users/edit/${user.id}`)}
                  className="btn btn-secondary"
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => setDeleteModal(user)}
                  className="btn btn-danger"
                >
                  🗑️ Eliminar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de confirmación */}
      {deleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirmar Eliminación</h3>
            <p>
              ¿Estás seguro de que deseas eliminar al usuario
              <strong> {deleteModal.full_name}</strong>?
            </p>
            <p className="warning-text">
              ⚠️ Esta acción no se puede deshacer.
            </p>
            <div className="modal-actions">
              <button
                onClick={() => setDeleteModal(null)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="btn btn-danger"
              >
                Confirmar Eliminación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
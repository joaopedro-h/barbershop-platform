CREATE TABLE memberships (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    tenant_id INT NOT NULL,
    role ENUM('owner', 'manager', 'barber') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_memberships_user_tenant (user_id, tenant_id),
    KEY idx_memberships_tenant (tenant_id),
    CONSTRAINT fk_memberships_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_memberships_tenant FOREIGN KEY (tenant_id) REFERENCES barbershops (id)
) ENGINE = InnoDB;
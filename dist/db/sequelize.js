"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VolStudy = exports.VolApply = exports.VolTot = exports.VolAssign = exports.Menu = exports.sequelize = void 0;
const sequelize_1 = require("sequelize");
const config = {
    host: process.env.DB_HOST || "",
    port: Number(process.env.DB_PORT) || 0,
    database: process.env.DB_NAME || "",
    user: process.env.DB_USER || "",
    password: process.env.DB_PASSWORD || "",
};
exports.sequelize = new sequelize_1.Sequelize(config.database, config.user, config.password, {
    host: config.host,
    port: config.port,
    dialect: "mysql"
});
exports.sequelize.authenticate()
    .then(() => {
    console.log('Connection has been established successfully.');
    // 현재 사용 중인 문자셋 확인
    return exports.sequelize.query('SHOW VARIABLES LIKE "character_set_%";');
})
    .then(([results]) => {
    console.log('Current character set settings:');
    console.log(results);
})
    .catch(err => {
    console.error('Unable to connect to the database:', err);
});
exports.Menu = exports.sequelize.define("Menu", {
    user_id: {
        type: sequelize_1.DataTypes.STRING(50),
        allowNull: false,
    },
    menu_no: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
    },
    selected_menu_no: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    menu_name: {
        type: sequelize_1.DataTypes.STRING(100),
        allowNull: false,
    },
    up_menu_no: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    auth_type: {
        type: sequelize_1.DataTypes.CHAR(1),
        allowNull: false,
    },
    view_path: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    img_path: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    step_no: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    display_order: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    isfolder: {
        type: sequelize_1.DataTypes.BOOLEAN,
        allowNull: false,
    },
}, {
    tableName: "v_user_menu",
    timestamps: false,
});
exports.VolAssign = exports.sequelize.define("VolAssign", {
    assign_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
    },
    team: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    dept: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    duty: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    detail_duty: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    skill: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    requirement: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    assign_status: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: false,
    },
    ins_dt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        defaultValue: sequelize_1.DataTypes.NOW,
    },
    upd_dt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    write_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    note: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
}, {
    tableName: "test_vol_assign",
    timestamps: false,
});
exports.VolTot = exports.sequelize.define("VolTot", {
    assign_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: false, // Ensuring this is not auto-incremented
    },
    team: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    dept: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    duty_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    duty_detail: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    skill_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    skill_etc_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    assign_status: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    assign_status_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    mem_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    apply_status: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    apply_status_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    country: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    city: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    nation_code: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    enc_phone: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    skill_indi: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    type_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    matl_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: true,
    },
    matl_name: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    url: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    home_display: {
        type: sequelize_1.DataTypes.STRING(1),
        allowNull: true,
    },
    study_dt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
}, {
    tableName: "v_vol_tot",
    timestamps: false,
});
exports.VolApply = exports.sequelize.define("VolApply", {
    mem_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: false, // Ensuring this is not auto-incremented
    },
    assign_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    country: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    city: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    nation_code: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    enc_phone: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
    skill_indi: {
        type: sequelize_1.DataTypes.STRING(255),
        allowNull: true,
    },
}, {
    tableName: "v_vol_apply",
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ["mem_id", "assign_id"],
        },
    ],
});
exports.VolStudy = exports.sequelize.define("VolStudy", {
    mem_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: false, // Ensuring this is not auto-incremented
    },
    matl_id: {
        type: sequelize_1.DataTypes.INTEGER,
        allowNull: false,
    },
    study_dt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
    },
}, {
    tableName: "v_vol_study",
    timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ["mem_id", "matl_id"],
        },
    ],
});
module.exports = { sequelize: exports.sequelize, Menu: exports.Menu, VolAssign: exports.VolAssign, VolTot: exports.VolTot, VolApply: exports.VolApply, VolStudy: exports.VolStudy };
//# sourceMappingURL=sequelize.js.map
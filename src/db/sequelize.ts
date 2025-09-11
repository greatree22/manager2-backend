import { Sequelize, Model, DataTypes } from "sequelize";
const config = {
    host: process.env.DB_HOST || "",
    port: Number(process.env.DB_PORT) || 0,
    database: process.env.DB_NAME || "",
    user: process.env.DB_USER || "",
    password: process.env.DB_PASSWORD || "",
};

export const sequelize = new Sequelize(config.database, config.user, config.password, {
  host: config.host,
  port: config.port,
  dialect: "mysql"
});

sequelize.authenticate()
    .then(() => {
        console.log('Connection has been established successfully.');
        // 현재 사용 중인 문자셋 확인
        return sequelize.query('SHOW VARIABLES LIKE "character_set_%";');
    })
    .then(([results]) => {
        console.log('Current character set settings:');
        console.log(results);
    })
    .catch(err => {
        console.error('Unable to connect to the database:', err);
    });

export const Menu = sequelize.define(
  "Menu",
  {
    user_id: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    menu_no: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    selected_menu_no: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    menu_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    up_menu_no: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    auth_type: {
      type: DataTypes.CHAR(1),
      allowNull: false,
    },
    view_path: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    img_path: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    step_no: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    display_order: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isfolder: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
  },
  {
    tableName: "v_user_menu",
    timestamps: false,
  }
);

export const VolAssign = sequelize.define(
    "VolAssign",
    {
        assign_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: true,
        },
        team: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        dept: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        duty: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        detail_duty: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        skill: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        requirement: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        assign_status: {
            type: DataTypes.STRING(255),
            allowNull: false,
        },
        ins_dt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },
        upd_dt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        write_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        note: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
    },
    {
        tableName: "test_vol_assign",
        timestamps: false,
    }
);


export const VolTot = sequelize.define(
    "VolTot",
    {
        assign_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: false, // Ensuring this is not auto-incremented
        },
        team: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        dept: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        duty_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        duty_detail: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        skill_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        skill_etc_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        assign_status: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        assign_status_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        mem_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        apply_status: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        apply_status_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        country: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        city: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        nation_code: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        enc_phone: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        skill_indi: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        type_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        matl_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        matl_name: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        url: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        home_display: {
            type: DataTypes.STRING(1),
            allowNull: true,
        },
        study_dt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    },
    {
        tableName: "v_vol_tot",
        timestamps: false,
    }
);

export const VolApply = sequelize.define(
    "VolApply",
    {
        mem_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: false, // Ensuring this is not auto-incremented
        },
        assign_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        country: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        city: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        nation_code: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        enc_phone: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        skill_indi: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
    },
    {
        tableName: "v_vol_apply",
        timestamps: false,
        indexes: [
            {
                unique: true,
                fields: ["mem_id", "assign_id"],
            },
        ],
    }
);

export const VolStudy = sequelize.define(
    "VolStudy",
    {
        mem_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
            autoIncrement: false, // Ensuring this is not auto-incremented
        },
        matl_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        study_dt: {
            type: DataTypes.DATE,
            allowNull: false,
        },
    },
    {
        tableName: "v_vol_study",
        timestamps: false,
        indexes: [
            {
                unique: true,
                fields: ["mem_id", "matl_id"],
            },
        ],
    }
);

module.exports = { sequelize, Menu, VolAssign, VolTot, VolApply, VolStudy};

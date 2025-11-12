import fs from 'fs-extra';
import path from 'path';
import { Sequelize, DataTypes, ModelCtor } from 'sequelize';
import express, { Express } from 'express';
import { generateRouterForModel } from './routeGenerator';

const MODELS_DIR = path.join(__dirname, '..', 'models');
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', '..', 'db.sqlite'),
  logging: false
});

// keep a map of runtime defined models
const runtimeModels: Record<string, ModelCtor<any>> = {};

type FieldDef = {
  name: string;
  type: string; // string|number|boolean|date|text
  required?: boolean;
  default?: any;
  unique?: boolean;
};

export async function ensureModelsDir() {
  await fs.ensureDir(MODELS_DIR);
}

export function convertFieldToSequelize(field: FieldDef) {
  const allowNull = !field.required;
  let type;
  switch ((field.type || 'string').toLowerCase()) {
    case 'string': type = DataTypes.STRING; break;
    case 'text': type = DataTypes.TEXT; break;
    case 'number': type = DataTypes.FLOAT; break;
    case 'integer': type = DataTypes.INTEGER; break;
    case 'boolean': type = DataTypes.BOOLEAN; break;
    case 'date': type = DataTypes.DATE; break;
    default: type = DataTypes.STRING;
  }
  const def: any = { type, allowNull };
  if (field.default !== undefined) def.defaultValue = field.default;
  if (field.unique) def.unique = true;
  return def;
}

export async function loadModelFiles(): Promise<any[]> {
  await ensureModelsDir();
  const files = await fs.readdir(MODELS_DIR);
  const models = [];
  for (const f of files.filter(x => x.endsWith('.json'))) {
    const filePath = path.join(MODELS_DIR, f);
    const raw = await fs.readFile(filePath, 'utf-8');
    try {
      models.push(JSON.parse(raw));
    } catch (e) {
      console.warn('invalid model json', f);
    }
  }
  return models;
}

export async function defineSequelizeModelFromDef(def: any) {
  const name = def.name;
  const tableName = def.tableName || (name.toLowerCase() + 's');
  const attributes: any = {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true }
  };
  for (const field of def.fields || []) {
    attributes[field.name] = convertFieldToSequelize(field);
  }
  // ensure owner field exists as a column if provided
  if (def.ownerField) {
    attributes[def.ownerField] = { type: DataTypes.STRING, allowNull: true };
  }
  const model = sequelize.define(name, attributes, { tableName, timestamps: true });
  runtimeModels[name] = model;
  await model.sync(); // create table if not exists
  return model;
}

export async function initDynamicModels(app: Express) {
  const defs = await loadModelFiles();
  for (const def of defs) {
    await defineSequelizeModelFromDef(def);
    const router = generateRouterForModel(def, runtimeModels[def.name]);
    app.use(`/api/${def.name.toLowerCase()}`, router);
    console.log(`Registered routes for model: ${def.name}`);
  }
}

/**
 * Publish a model - write JSON file and register with runtime
 */
export async function publishModel(app: Express, def: any) {
  await ensureModelsDir();
  const filePath = path.join(MODELS_DIR, `${def.name}.json`);
  await fs.writeFile(filePath, JSON.stringify(def, null, 2), 'utf-8');
  // define sequelize model and register routes
  const model = await defineSequelizeModelFromDef(def);
  const router = generateRouterForModel(def, model);
  app.use(`/api/${def.name.toLowerCase()}`, router);
  return { success: true, path: filePath };
}

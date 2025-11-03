import { Injectable } from '@angular/core';
import { SQLite, SQLiteObject } from '@awesome-cordova-plugins/sqlite/ngx';
import { Platform } from '@ionic/angular';
import { BehaviorSubject } from 'rxjs';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {

  private database!: SQLiteObject;
  private isDbReady: BehaviorSubject<boolean> = new BehaviorSubject(false);
  private tasksList = new BehaviorSubject<Task[]>([]);

  constructor(private sqlite: SQLite, private platform: Platform) {
    this.platform.ready().then(() => {
      this.initDB();
    });
  }

  private async initDB() {
    try {
      this.database = await this.sqlite.create({
        name: 'tasks.db',
        location: 'default'
      });

      await this.database.executeSql(
        `CREATE TABLE IF NOT EXISTS tasks(
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT,
          description TEXT,
          category TEXT,
          priority TEXT,
          status TEXT
        )`, []
      );

      this.loadTasks();
      this.isDbReady.next(true);
    } catch (e) {
      console.error('Error inicializando BD:', e);
    }
  }

  getDatabaseState() {
    return this.isDbReady.asObservable();
  }

  getTasks() {
    return this.tasksList.asObservable();
  }

  async loadTasks() {
    const res = await this.database.executeSql('SELECT * FROM tasks', []);
    let items: Task[] = [];
    for (let i = 0; i < res.rows.length; i++) {
      items.push(res.rows.item(i));
    }
    this.tasksList.next(items);
  }

  async addTask(task: Task) {
    const data = [task.title, task.description, task.category, task.priority, task.status];
    await this.database.executeSql(
      `INSERT INTO tasks (title, description, category, priority, status) VALUES (?, ?, ?, ?, ?)`, data
    );
    this.loadTasks();
  }

  async updateTask(task: Task) {
    const data = [task.title, task.description, task.category, task.priority, task.status, task.id];
    await this.database.executeSql(
      `UPDATE tasks SET title=?, description=?, category=?, priority=?, status=? WHERE id=?`, data
    );
    this.loadTasks();
  }

  async deleteTask(id: number) {
    await this.database.executeSql('DELETE FROM tasks WHERE id=?', [id]);
    this.loadTasks();
  }

  async toggleStatus(task: Task) {
    const newStatus = task.status === 'pendiente' ? 'completado' : 'pendiente';
    await this.database.executeSql('UPDATE tasks SET status=? WHERE id=?', [newStatus, task.id]);
    this.loadTasks();
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController } from '@ionic/angular';
import { DatabaseService } from '../services/database.service';
import { Task } from '../models/task.model';

@Component({
 selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true, // ✅ MUY IMPORTANTE
  imports: [IonicModule, FormsModule]
})
export class HomePage implements OnInit {

  tasks: Task[] = [];
  filterCategory: string = '';
  filterPriority: string = '';

  constructor(
    private dbService: DatabaseService,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
    this.dbService.getDatabaseState().subscribe(ready => {
      if (ready) {
        this.dbService.getTasks().subscribe(tasks => {
          this.tasks = tasks;
        });
      }
    });
  }

  get filteredTasks() {
    return this.tasks.filter(task =>
      (!this.filterCategory || task.category === this.filterCategory) &&
      (!this.filterPriority || task.priority === this.filterPriority)
    );
  }

  async addTask() {
    const alert = await this.alertCtrl.create({
      header: 'Nueva tarea',
      inputs: [
        { name: 'title', type: 'text', placeholder: 'Título' },
        { name: 'description', type: 'text', placeholder: 'Descripción' },
        { name: 'category', type: 'text', placeholder: 'Categoría' },
        { name: 'priority', type: 'text', placeholder: 'Prioridad (bajo, medio, alto)' }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: data => {
            const newTask: Task = { ...data, status: 'pendiente' };
            this.dbService.addTask(newTask);
          }
        }
      ]
    });
    await alert.present();
  }

  async editTask(task: Task) {
    const alert = await this.alertCtrl.create({
      header: 'Editar tarea',
      inputs: [
        { name: 'title', type: 'text', value: task.title },
        { name: 'description', type: 'text', value: task.description },
        { name: 'category', type: 'text', value: task.category },
        { name: 'priority', type: 'text', value: task.priority }
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: data => {
            const updatedTask = { ...task, ...data };
            this.dbService.updateTask(updatedTask);
          }
        }
      ]
    });
    await alert.present();
  }

  deleteTask(id: number) {
    this.dbService.deleteTask(id);
  }

  toggleStatus(task: Task) {
    this.dbService.toggleStatus(task);
  }
}

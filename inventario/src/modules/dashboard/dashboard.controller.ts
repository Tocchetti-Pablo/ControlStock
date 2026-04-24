// src/modules/dashboard/dashboard.controller.ts

import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { FindFlowDto } from './find-flow.dto';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('kpis')
  getKpis() {
    return this.dashboardService.getKpiSummary();
  }

  @Get('low-stock-details')
  getLowStockItems(){
    return this.dashboardService.getLowStockDetails();
  }

  @Get('flow-by-date')
  getFlowByDateRange(@Query() query: FindFlowDto){
    return this.dashboardService.getFlowByDateRange(query);
  }
}

(function () {
  const { money, esc, num, round2, today, uid, toast, openModal, closeModal, isDateInPeriod, CASH_TYPE_LABELS, MOVEMENT_LABELS } = window.SahabaHelpers;

  let state = {
    cashPeriod: 'all',
    reportPeriod: 'all',
    reportTab: 'sales',
    returnTab: 'sale_return',
    invSearch: ''
  };

  function renderInventory() {
    const db = window.SahabaDB.getDB();
    const q = state.invSearch.trim().toLowerCase();
    const products = db.products.filter((p) =>
      !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)
    );
    const totalVal = db.products.reduce((a, p) => a + num(p.qty) * num(p.avgCost), 0);

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="card-title">إدارة المنتجات والمخزون</span>
            <span class="badge badge-info" style="margin-right:8px;">إجمالي قيمة المخزون: ${money(totalVal)}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="form-control" style="width:200px;padding:6px 10px;" placeholder="بحث بالاسم أو الكود..." value="${esc(state.invSearch)}" id="invSearchInput" />
            <button class="btn btn-primary" data-action="open-add-product">+ منتج جديد</button>
          </div>
        </div>
        ${products.length === 0
          ? '<div class="empty-state">لا توجد منتجات مطابقة</div>'
          : `<div class="table-wrap"><table>
              <thead>
                <tr>
                  <th>الكود</th><th>المنتج</th><th>سعر الشراء</th><th>متوسط التكلفة</th><th>سعر البيع</th><th>الكمية</th><th>حد التنبيه</th><th>قيمة المخزون</th><th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                ${products.map((p) => {
                  const low = p.qty <= p.minQty;
                  return `
                    <tr>
                      <td>${esc(p.code)}</td>
                      <td style="font-weight:700;">${esc(p.name)}</td>
                      <td>${money(p.buyPrice)}</td>
                      <td>${money(p.avgCost)}</td>
                      <td>${money(p.sellPrice)}</td>
                      <td><span class="badge ${low ? 'badge-danger' : 'badge-success'}">${p.qty}</span></td>
                      <td>${p.minQty}</td>
                      <td style="font-weight:700;">${money(num(p.qty) * num(p.avgCost))}</td>
                      <td>
                        <button class="btn btn-sm btn-outline" data-action="adjust-stock" data-id="${p.id}">تسوية/جرد</button>
                        <button class="btn btn-sm btn-secondary" data-action="product-history" data-id="${p.id}">الحركات</button>
                        <button class="btn btn-sm btn-info" data-action="edit-product" data-id="${p.id}">تعديل</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderSales() {
    const db = window.SahabaDB.getDB();
    const list = [...db.sales].reverse();
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">فواتير المبيعات (${list.length})</span>
          <button class="btn btn-primary" data-action="quick-sale">+ فاتورة بيع جديدة</button>
        </div>
        ${list.length === 0
          ? '<div class="empty-state">لا توجد فواتير مبيعات بعد</div>'
          : `<div class="table-wrap"><table>
              <thead>
                <tr><th>رقم الفاتورة</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th>الخصم</th><th>المدفوع</th><th>المتبقي</th><th>التكلفة</th><th>الربح</th><th>تفاصيل</th></tr>
              </thead>
              <tbody>
                ${list.map((s) => {
                  const cust = db.customers.find((c) => c.id === s.customerId);
                  return `
                    <tr>
                      <td>#${esc(s.invoiceNo)}</td>
                      <td>${esc(s.date)}</td>
                      <td>${esc(cust ? cust.name : 'عميل غير معروف')}</td>
                      <td style="font-weight:700;">${money(s.total)}</td>
                      <td>${money(s.discount)}</td>
                      <td style="color:var(--primary);font-weight:700;">${money(s.paid)}</td>
                      <td><span class="badge ${s.remaining > 0 ? 'badge-warning' : 'badge-success'}">${money(s.remaining)}</span></td>
                      <td>${money(s.cogs)}</td>
                      <td style="color:var(--primary);font-weight:700;">${money(s.profit)}</td>
                      <td><button class="btn btn-sm btn-outline" data-action="view-sale" data-id="${s.id}">عرض</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderPurchases() {
    const db = window.SahabaDB.getDB();
    const list = [...db.purchases].reverse();
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">فواتير المشتريات (${list.length})</span>
          <button class="btn btn-primary" data-action="quick-purchase">+ فاتورة شراء جديدة</button>
        </div>
        ${list.length === 0
          ? '<div class="empty-state">لا توجد فواتير مشتريات بعد</div>'
          : `<div class="table-wrap"><table>
              <thead>
                <tr><th>رقم الفاتورة</th><th>التاريخ</th><th>المورد</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th><th>تفاصيل</th></tr>
              </thead>
              <tbody>
                ${list.map((p) => {
                  const sup = db.suppliers.find((s) => s.id === p.supplierId);
                  return `
                    <tr>
                      <td>#${esc(p.invoiceNo)}</td>
                      <td>${esc(p.date)}</td>
                      <td>${esc(sup ? sup.name : 'مورد غير معروف')}</td>
                      <td style="font-weight:700;">${money(p.total)}</td>
                      <td style="color:var(--info);font-weight:700;">${money(p.paid)}</td>
                      <td><span class="badge ${p.remaining > 0 ? 'badge-danger' : 'badge-success'}">${money(p.remaining)}</span></td>
                      <td><button class="btn btn-sm btn-outline" data-action="view-purchase" data-id="${p.id}">عرض</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderCustomers() {
    const db = window.SahabaDB.getDB();
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">العملاء والحسابات (${db.customers.length})</span>
          <button class="btn btn-primary" data-action="open-add-customer">+ عميل جديد</button>
        </div>
        ${db.customers.length === 0
          ? '<div class="empty-state">لا يوجد عملاء مسجلون</div>'
          : `<div class="table-wrap"><table>
              <thead>
                <tr><th>الاسم</th><th>الهاتف</th><th>رصيد افتتاحي</th><th>المشتريات</th><th>المدفوع</th><th>المرتجعات</th><th>المديونية</th><th>رصيد دائن</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                ${db.customers.map((c) => {
                  const sum = window.SahabaAccounting.getCustomerSummary(c.id);
                  return `
                    <tr>
                      <td style="font-weight:700;">${esc(c.name)}</td>
                      <td>${esc(c.phone || '-')}</td>
                      <td>${money(c.openingBalance)}</td>
                      <td>${money(sum.totalPurchases)}</td>
                      <td>${money(sum.totalPaid)}</td>
                      <td>${money(sum.totalReturns)}</td>
                      <td><span class="badge ${sum.debt > 0 ? 'badge-warning' : 'badge-neutral'}">${money(sum.debt)}</span></td>
                      <td><span class="badge ${sum.credit > 0 ? 'badge-info' : 'badge-neutral'}">${money(sum.credit)}</span></td>
                      <td>
                        <button class="btn btn-sm btn-primary" data-action="collect-customer" data-id="${c.id}">تحصيل</button>
                        <button class="btn btn-sm btn-outline" data-action="customer-statement" data-id="${c.id}">كشف حساب</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderSuppliers() {
    const db = window.SahabaDB.getDB();
    return `
      <div class="card">
        <div class="card-header">
          <span class="card-title">الموردون والحسابات (${db.suppliers.length})</span>
          <button class="btn btn-primary" data-action="open-add-supplier">+ مورد جديد</button>
        </div>
        ${db.suppliers.length === 0
          ? '<div class="empty-state">لا يوجد موردون مسجلون</div>'
          : `<div class="table-wrap"><table>
              <thead>
                <tr><th>المورد</th><th>الهاتف</th><th>رصيد افتتاحي</th><th>المشتريات</th><th>المدفوعات</th><th>المرتجعات</th><th>المديونية</th><th>رصيد دائن</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                ${db.suppliers.map((s) => {
                  const sum = window.SahabaAccounting.getSupplierSummary(s.id);
                  return `
                    <tr>
                      <td style="font-weight:700;">${esc(s.name)}</td>
                      <td>${esc(s.phone || '-')}</td>
                      <td>${money(s.openingBalance)}</td>
                      <td>${money(sum.totalPurchases)}</td>
                      <td>${money(sum.totalPaid)}</td>
                      <td>${money(sum.totalReturns)}</td>
                      <td><span class="badge ${sum.debt > 0 ? 'badge-danger' : 'badge-neutral'}">${money(sum.debt)}</span></td>
                      <td><span class="badge ${sum.credit > 0 ? 'badge-info' : 'badge-neutral'}">${money(sum.credit)}</span></td>
                      <td>
                        <button class="btn btn-sm btn-info" data-action="pay-supplier" data-id="${s.id}">سداد</button>
                        <button class="btn btn-sm btn-outline" data-action="supplier-statement" data-id="${s.id}">كشف حساب</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderCash() {
    const allCash = window.SahabaAccounting.getCashSummary('all');
    const filtered = window.SahabaAccounting.getCashSummary(state.cashPeriod);
    const list = [...filtered.transactions].reverse();

    return `
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">الرصيد الحالي بالخزنة</span>
          <span class="kpi-value positive">${money(allCash.balance)}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">إجمالي المقبوضات (الفترة)</span>
          <span class="kpi-value info">${money(filtered.totalIn)}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">إجمالي المدفوعات (الفترة)</span>
          <span class="kpi-value negative">${money(filtered.totalOut)}</span>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="tabs" style="margin-bottom:0;">
            ${[
              ['all', 'الكل'],
              ['today', 'اليوم'],
              ['week', 'أسبوعي'],
              ['month', 'شهري']
            ].map(([k, lbl]) => `<button class="tab-btn ${state.cashPeriod === k ? 'active' : ''}" data-action="set-cash-period" data-val="${k}">${lbl}</button>`).join('')}
          </div>
          <button class="btn btn-primary" data-action="open-cash-modal">+ تسجيل حركة خزنة</button>
        </div>

        ${list.length === 0
          ? '<div class="empty-state">لا توجد حركات في هذه الفترة</div>'
          : `<div class="table-wrap"><table>
              <thead><tr><th>التاريخ</th><th>النوع</th><th>البيان</th><th>الاتجاه</th><th>المبلغ</th></tr></thead>
              <tbody>
                ${list.map((t) => `
                  <tr>
                    <td>${esc(t.date)}</td>
                    <td><span class="badge ${t.direction === 'in' ? 'badge-success' : 'badge-danger'}">${esc(CASH_TYPE_LABELS[t.type] || t.type)}</span></td>
                    <td>${esc(t.description)}</td>
                    <td>${t.direction === 'in' ? 'وارد (+)' : 'صادر (-)'}</td>
                    <td style="font-weight:700;color:${t.direction === 'in' ? 'var(--primary)' : 'var(--danger)'}">${money(t.amount)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderExpenses() {
    const db = window.SahabaDB.getDB();
    const list = [...db.expenses].reverse();
    const total = list.reduce((a, e) => a + num(e.amount), 0);

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="card-title">المصروفات التشغيلية</span>
            <span class="badge badge-danger" style="margin-right:8px;">الإجمالي: ${money(total)}</span>
          </div>
          <button class="btn btn-primary" data-action="open-add-expense">+ تسجيل مصروف</button>
        </div>
        ${list.length === 0
          ? '<div class="empty-state">لا توجد مصروفات مسجلة</div>'
          : `<div class="table-wrap"><table>
              <thead><tr><th>التاريخ</th><th>التصنيف</th><th>طريقة الدفع</th><th>الوصف</th><th>المبلغ</th></tr></thead>
              <tbody>
                ${list.map((e) => `
                  <tr>
                    <td>${esc(e.date)}</td>
                    <td><span class="badge badge-warning">${esc(e.category)}</span></td>
                    <td>${esc(e.paymentMethod)}</td>
                    <td>${esc(e.description || '-')}</td>
                    <td style="color:var(--danger);font-weight:700;">${money(e.amount)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderAccounting() {
    const ov = window.SahabaAccounting.getFinancialOverview();
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">قائمة الدخل والأرباح والخسائر</span></div>
          <div class="summary-row"><span>إجمالي المبيعات</span><strong>${money(ov.grossSales)}</strong></div>
          <div class="summary-row"><span>(-) مرتجعات المبيعات</span><strong style="color:var(--danger)">${money(ov.salesReturnsTotal)}</strong></div>
          <div class="summary-row"><span><strong>صافي الإيرادات</strong></span><strong>${money(ov.revenue)}</strong></div>
          <div class="summary-row"><span>(-) تكلفة البضاعة المباعة (COGS)</span><strong style="color:var(--danger)">${money(ov.cogs)}</strong></div>
          <div class="summary-row"><span><strong>مجمل الربح</strong></span><strong style="color:var(--info)">${money(ov.grossProfit)}</strong></div>
          <div class="summary-row"><span>(-) مصروفات التشغيل</span><strong style="color:var(--danger)">${money(ov.totalExpenses)}</strong></div>
          <div class="summary-row"><span>(+) إيرادات أخرى</span><strong style="color:var(--primary)">${money(ov.otherIncome)}</strong></div>
          <div class="summary-row" style="font-size:15px;padding-top:12px;">
            <span><strong>صافي الربح النهائي</strong></span>
            <strong style="color:${ov.netProfit >= 0 ? 'var(--primary)' : 'var(--danger)'}">${money(ov.netProfit)}</strong>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><span class="card-title">تقرير الأصول والالتزامات ورأس المال</span></div>
          <div class="summary-row"><span>رصيد الخزنة النقدي</span><strong>${money(ov.cashBalance)}</strong></div>
          <div class="summary-row"><span>قيمة المخزون الحالي</span><strong>${money(ov.inventoryValue)}</strong></div>
          <div class="summary-row"><span>مستحقات على العملاء (مديونية)</span><strong>${money(ov.customerReceivables)}</strong></div>
          <div class="summary-row"><span>أرصدة دائنة لدى الموردين</span><strong>${money(ov.supplierCredits)}</strong></div>
          <div class="summary-row"><span><strong>إجمالي الأصول</strong></span><strong style="color:var(--primary)">${money(ov.totalAssets)}</strong></div>
          <hr style="border:none;border-top:1px solid var(--border);margin:8px 0;" />
          <div class="summary-row"><span>ديون للموردين</span><strong style="color:var(--danger)">${money(ov.supplierPayables)}</strong></div>
          <div class="summary-row"><span>أرصدة دائنة للعملاء</span><strong style="color:var(--warning)">${money(ov.customerCredits)}</strong></div>
          <div class="summary-row"><span><strong>إجمالي الالتزامات</strong></span><strong style="color:var(--danger)">${money(ov.totalLiabilities)}</strong></div>
          <hr style="border:none;border-top:1px solid var(--border);margin:8px 0;" />
          <div class="summary-row"><span>رأس المال المضاف</span><strong>${money(ov.capitalAdded)}</strong></div>
          <div class="summary-row"><span>(-) المسحوبات الشخصية</span><strong style="color:var(--danger)">${money(ov.ownerDraws)}</strong></div>
          <div class="summary-row"><span><strong>صافي حقوق الملكية (الأصول - الالتزامات)</strong></span><strong style="color:var(--info)">${money(ov.netEquity)}</strong></div>
        </div>
      </div>
    `;
  }

  function renderReturns() {
    const db = window.SahabaDB.getDB();
    const list = db.returns.filter((r) => r.type === state.returnTab).reverse();
    return `
      <div class="card">
        <div class="card-header">
          <div class="tabs" style="margin-bottom:0;">
            <button class="tab-btn ${state.returnTab === 'sale_return' ? 'active' : ''}" data-action="set-return-tab" data-val="sale_return">مرتجعات المبيعات</button>
            <button class="tab-btn ${state.returnTab === 'purchase_return' ? 'active' : ''}" data-action="set-return-tab" data-val="purchase_return">مرتجعات المشتريات</button>
          </div>
          <button class="btn btn-primary" data-action="open-add-return">+ تسجيل مرتجع</button>
        </div>

        ${list.length === 0
          ? '<div class="empty-state">لا توجد مرتجعات مسجلة في هذا القسم</div>'
          : `<div class="table-wrap"><table>
              <thead><tr><th>رقم المرتجع</th><th>التاريخ</th><th>الفاتورة الأصلية</th><th>الطرف</th><th>المنتج والكمية</th><th>الإجمالي</th><th>ملاحظة</th></tr></thead>
              <tbody>
                ${list.map((r) => {
                  const party = r.type === 'sale_return'
                    ? db.customers.find((c) => c.id === r.partyId)
                    : db.suppliers.find((s) => s.id === r.partyId);
                  return `
                    <tr>
                      <td>#${esc(r.returnNo || r.id)}</td>
                      <td>${esc(r.date)}</td>
                      <td>#${esc(r.refInvoiceNo)}</td>
                      <td>${esc(party ? party.name : '-')}</td>
                      <td>${r.items.map((i) => `${esc(i.name)} (${i.qty})`).join('، ')}</td>
                      <td style="font-weight:700;">${money(r.total)}</td>
                      <td>${esc(r.note || '-')}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table></div>`
        }
      </div>
    `;
  }

  function renderReports() {
    const db = window.SahabaDB.getDB();
    const p = state.reportPeriod;
    const sales = db.sales.filter((s) => isDateInPeriod(s.date, p));
    const purchases = db.purchases.filter((x) => isDateInPeriod(x.date, p));
    const expenses = db.expenses.filter((e) => isDateInPeriod(e.date, p));

 
import React, { useEffect, useState } from 'react';
import API from '../components/api';
import Toast from '../components/Toast';

function FleetCompare() {
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Feature 2: EMI & Resale Simulator state
  const [carPrice, setCarPrice] = useState('1200000');
  const [downPayment, setDownPayment] = useState('250000');
  const [interestRate, setInterestRate] = useState('9.2');
  const [tenureMonths, setTenureMonths] = useState('60');
  const [vehicleAgeYears, setVehicleAgeYears] = useState('2');

  // Feature 3: Emergency SOS Dispatch state
  const [sosVehicleId, setSosVehicleId] = useState('');
  const [sosIssue, setSosIssue] = useState('Engine Won’t Start / Battery Dead');
  const [sosLocation, setSosLocation] = useState('Outer Ring Road, Bengaluru');

  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    const load = async () => {
      try {
        const [vRes, sRes, fRes] = await Promise.allSettled([
          API.get('/vehicles'),
          API.get('/services'),
          API.get('/fuel'),
        ]);
        const vList =
          vRes.status === 'fulfilled' && Array.isArray(vRes.value.data)
            ? vRes.value.data
            : [];
        setVehicles(vList);
        setSosVehicleId(vList[0]?._id || '');
        setServices(
          sRes.status === 'fulfilled' && Array.isArray(sRes.value.data)
            ? sRes.value.data
            : []
        );
        setFuelLogs(
          fRes.status === 'fulfilled' && Array.isArray(fRes.value.data)
            ? fRes.value.data
            : []
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div className="spinner" />;

  // Feature 1: Per-vehicle analytics leaderboard
  const leaderboard = vehicles
    .map((v) => {
      const vServices = services.filter(
        (s) => (s.vehicle?._id || s.vehicle) === v._id
      );
      const vFuel = fuelLogs.filter(
        (f) => (f.vehicle?._id || f.vehicle) === v._id
      );
      const maintCost = vServices.reduce((s, item) => s + Number(item.cost || 0), 0);
      const fuelCost = vFuel.reduce((s, item) => s + Number(item.totalCost || 0), 0);
      const totalCost = maintCost + fuelCost;
      const km = Number(v.mileage || 0);
      const costPerKm = km > 0 && totalCost > 0 ? (totalCost / km).toFixed(2) : '0.00';

      return {
        ...v,
        maintCost,
        fuelCost,
        totalCost,
        costPerKm: Number(costPerKm),
        serviceCount: vServices.length,
      };
    })
    .sort((a, b) => a.costPerKm - b.costPerKm);

  // Feature 2: EMI & Depreciation math
  const principal = Math.max(0, Number(carPrice || 0) - Number(downPayment || 0));
  const monthlyRate = Number(interestRate || 0) / 12 / 100;
  const n = Math.max(1, Number(tenureMonths || 1));
  const emi =
    monthlyRate > 0
      ? Math.round(
          (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) /
            (Math.pow(1 + monthlyRate, n) - 1)
        )
      : Math.round(principal / n);

  const age = Math.max(0, Number(vehicleAgeYears || 0));
  const resaleValue = Math.round(
    Number(carPrice || 0) * Math.pow(0.86, age)
  );

  // Feature 3: SOS Dispatch text
  const selectedSosCar = vehicles.find((v) => v._id === sosVehicleId);
  const sosBannerText = `🚨 AUTOCARE SOS DISPATCH | Vehicle: ${
    selectedSosCar
      ? `${selectedSosCar.make} ${selectedSosCar.model} (${selectedSosCar.licensePlate})`
      : 'Fleet Vehicle'
  } | Issue: ${sosIssue} | Location: ${sosLocation}`;

  const copySos = () => {
    navigator.clipboard?.writeText(sosBannerText);
    setToast({ message: 'Emergency SOS dispatch copied to clipboard', type: 'success' });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fleet Intelligence, EMI &amp; SOS Hub</h1>
          <p className="page-sub">
            Compare ₹/km vehicle efficiency, simulate EMI &amp; resale value, and dispatch roadside SOS
          </p>
        </div>
      </div>

      {/* Feature 1: Vehicle Cost-Per-Km Leaderboard */}
      <div className="card">
        <div className="card-head">
          <span className="card-title">
            1. Fleet Cost-per-km Efficiency Leaderboard ({leaderboard.length})
          </span>
          <span className="role-pill mono">Live MongoDB Telemetry</span>
        </div>

        {leaderboard.length === 0 ? (
          <p className="page-sub">
            Add vehicles in Fleet Vehicles to compare their operating cost per kilometer.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Vehicle</th>
                  <th>Odometer</th>
                  <th>Service Spend</th>
                  <th>Fuel Spend</th>
                  <th>Running Cost</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((v, index) => (
                  <tr key={v._id}>
                    <td>
                      <span className="role-pill mono">#{index + 1}</span>
                    </td>
                    <td>
                      <strong>
                        {v.make} {v.model}
                      </strong>{' '}
                      <span className="plate" style={{ marginLeft: '0.45rem' }}>
                        {v.licensePlate}
                      </span>
                    </td>
                    <td className="mono">
                      {Number(v.mileage || 0).toLocaleString('en-IN')} km
                    </td>
                    <td className="mono">₹{v.maintCost.toLocaleString('en-IN')}</td>
                    <td className="mono">₹{v.fuelCost.toLocaleString('en-IN')}</td>
                    <td>
                      <span className="badge badge-completed mono">
                        ₹{v.costPerKm.toFixed(2)} / km
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="analytics-grid">
        {/* Feature 2: EMI & Resale Depreciation Calculator */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">2. Auto EMI &amp; Resale Value Simulator</span>
            <span className="role-pill mono">₹ INR</span>
          </div>

          <div className="kpi-grid" style={{ marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Vehicle On-Road Price (₹)</label>
              <input
                type="number"
                value={carPrice}
                onChange={(e) => setCarPrice(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Down Payment (₹)</label>
              <input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Interest Rate (% p.a.)</label>
              <input
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Tenure (Months) / Age (Yrs)</label>
              <div className="toolbar">
                <input
                  type="number"
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(e.target.value)}
                  style={{ width: '48%' }}
                />
                <input
                  type="number"
                  value={vehicleAgeYears}
                  onChange={(e) => setVehicleAgeYears(e.target.value)}
                  style={{ width: '48%' }}
                />
              </div>
            </div>
          </div>

          <div className="telemetry-preview">
            <div className="mini-metric">
              <div className="kpi-label">Monthly Loan EMI</div>
              <div className="kpi-val mono" style={{ fontSize: '1.45rem' }}>
                ₹{emi.toLocaleString('en-IN')}/mo
              </div>
              <div className="kpi-foot">
                Principal: ₹{principal.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="mini-metric">
              <div className="kpi-label">Est. Resale After {age} Yr(s)</div>
              <div className="kpi-val mono" style={{ fontSize: '1.45rem' }}>
                ₹{resaleValue.toLocaleString('en-IN')}
              </div>
              <div className="kpi-foot">14% annual market depreciation</div>
            </div>
          </div>
        </div>

        {/* Feature 3: Emergency SOS & Roadside Dispatch */}
        <div className="card">
          <div className="card-head">
            <span className="card-title">3. Roadside SOS Dispatch</span>
            <span className="badge badge-progress">24×7 Support</span>
          </div>

          <div className="form-group">
            <label>Affected Vehicle</label>
            <select
              value={sosVehicleId}
              onChange={(e) => setSosVehicleId(e.target.value)}
            >
              <option value="">Select vehicle</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.make} {v.model} ({v.licensePlate})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Breakdown Type</label>
            <select
              value={sosIssue}
              onChange={(e) => setSosIssue(e.target.value)}
            >
              <option value="Engine Won’t Start / Battery Dead">
                Engine Won’t Start / Battery Dead
              </option>
              <option value="Flat Tire / Rim Damage">Flat Tire / Rim Damage</option>
              <option value="Engine Overheating Warning">
                Engine Overheating Warning
              </option>
              <option value="Flatbed Towing Required">Flatbed Towing Required</option>
            </select>
          </div>

          <div className="form-group">
            <label>Current Highway / City Landmark</label>
            <input
              value={sosLocation}
              onChange={(e) => setSosLocation(e.target.value)}
            />
          </div>

          <div
            className="mini-metric mono"
            style={{ fontSize: '0.78rem', marginBottom: '0.85rem' }}
          >
            {sosBannerText}
          </div>

          <button type="button" onClick={copySos} className="btn btn-primary btn-full">
            📋 Copy Emergency SOS Dispatch
          </button>
        </div>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

export default FleetCompare;
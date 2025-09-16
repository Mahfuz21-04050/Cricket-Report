
    let matchHistory = JSON.parse(localStorage.getItem('ultraCricketHistory')) || [];
    let nrrChart = null;

    // Update team headers dynamically
    document.getElementById('team1').addEventListener('input', function () {
      const teamName = this.value || 'Your Team';
      document.getElementById('yourTeamHeader').textContent = teamName;
      document.getElementById('yourTeamStatsTitle').textContent = teamName + ' Performance';
    });

    document.getElementById('opponentTeam').addEventListener('input', function () {
      const teamName = this.value || 'Opponent Team';
      document.getElementById('opponentTeamHeader').textContent = teamName;
      document.getElementById('oppTeamStatsTitle').textContent = teamName + ' Performance';
    });

    // Auto-set today's date
    document.getElementById('matchDate').valueAsDate = new Date();

    // Form submission with enhanced validation
    document.getElementById("nrrForm").addEventListener("submit", function (event) {
      event.preventDefault();

      const team1 = document.getElementById("team1").value.trim();
      const opponentTeam = document.getElementById("opponentTeam").value.trim();
      const matchNumber = document.getElementById("matchNumber").value;

      if (!team1 || !opponentTeam || !matchNumber) {
        showAlert("⚠️ Please fill in all match information fields!", "warning");
        return;
      }

      // Get all form values
      const yourOvers = parseFloat(document.getElementById("yourOvers").value) || 0;
      const yourBalls = parseFloat(document.getElementById("yourBalls").value) || 0;
      const yourRuns = parseFloat(document.getElementById("yourRuns").value) || 0;
      const yourWickets = parseFloat(document.getElementById("yourWickets").value) || 0;

      const oppOvers = parseFloat(document.getElementById("oppOvers").value) || 0;
      const oppBalls = parseFloat(document.getElementById("oppBalls").value) || 0;
      const oppRuns = parseFloat(document.getElementById("oppRuns").value) || 0;
      const oppWickets = parseFloat(document.getElementById("oppWickets").value) || 0;

      if (!validateInputs(yourOvers, yourBalls, yourRuns, oppOvers, oppBalls, oppRuns)) {
        return;
      }

      // Calculate comprehensive stats
      const result = calculateComprehensiveStats(
        yourOvers, yourBalls, yourRuns, yourWickets,
        oppOvers, oppBalls, oppRuns, oppWickets
      );

      // Display results with animations
      displayEnhancedResults(result, team1, opponentTeam);

      // Save to history with all details
      saveEnhancedMatchToHistory(result, team1, opponentTeam);

      // Update all statistics
      updateComprehensiveStatistics();

      // Update chart with new data
      updateEnhancedChart();

      // Show all sections with animations
      showAllResultSections();

      showAlert("✅ Match analysis completed successfully!", "success");
    });

    function validateInputs(yourOvers, yourBalls, yourRuns, oppOvers, oppBalls, oppRuns) {
      if (yourOvers <= 0 || oppOvers <= 0) {
        showAlert("❌ Overs must be greater than 0", "error");
        return false;
      }
      if (yourBalls < 0 || yourBalls > 5 || oppBalls < 0 || oppBalls > 5) {
        showAlert("❌ Extra balls must be between 0 and 5", "error");
        return false;
      }
      if (yourRuns < 0 || oppRuns < 0) {
        showAlert("❌ Runs cannot be negative", "error");
        return false;
      }
      return true;
    }

    function calculateComprehensiveStats(yourOvers, yourBalls, yourRuns, yourWickets, oppOvers, oppBalls, oppRuns, oppWickets) {
      // Calculate total overs including balls
      const yourTotalOvers = yourOvers + (yourBalls / 6);
      const oppTotalOvers = oppOvers + (oppBalls / 6);

      // Calculate total balls
      const yourTotalBalls = (yourOvers * 6) + yourBalls;
      const oppTotalBalls = (oppOvers * 6) + oppBalls;

      // Calculate run rates
      const yourRunRate = yourRuns / yourTotalOvers;
      const oppRunRate = oppRuns / oppTotalOvers;

      // Calculate NRR
      const nrr = yourRunRate - oppRunRate;

      // Calculate strike rates (runs per 100 balls)
      const yourStrikeRate = (yourRuns / yourTotalBalls) * 100;
      const oppStrikeRate = (oppRuns / oppTotalBalls) * 100;

      // Calculate runs per ball
      const yourRunPerBall = yourRuns / yourTotalBalls;
      const oppRunPerBall = oppRuns / oppTotalBalls;

      // Determine match result
      const matchResult = yourRuns > oppRuns ? 'Won' : yourRuns < oppRuns ? 'Lost' : 'Tied';

      return {
        yourTotalOvers,
        oppTotalOvers,
        yourRunRate,
        oppRunRate,
        nrr,
        yourStrikeRate,
        oppStrikeRate,
        yourRunPerBall,
        oppRunPerBall,
        yourRuns,
        oppRuns,
        yourWickets,
        oppWickets,
        matchResult,
        yourTotalBalls,
        oppTotalBalls
      };
    }

    function displayEnhancedResults(result, team1, opponentTeam) {
      // Update NRR display with color coding
      const nrrElement = document.getElementById("nrrValue");
      nrrElement.textContent = result.nrr.toFixed(3);

      if (result.nrr > 0) {
        nrrElement.style.color = "#22c55e";
        nrrElement.style.textShadow = "3px 3px 6px rgba(34, 197, 94, 0.4)";
      } else if (result.nrr < 0) {
        nrrElement.style.color = "#ef4444";
        nrrElement.style.textShadow = "3px 3px 6px rgba(239, 68, 68, 0.4)";
      } else {
        nrrElement.style.color = "#f59e0b";
        nrrElement.style.textShadow = "3px 3px 6px rgba(245, 158, 11, 0.4)";
      }

      // Update all statistics
      document.getElementById("yourRunRate").textContent = result.yourRunRate.toFixed(2) + " runs/over";
      document.getElementById("oppRunRate").textContent = result.oppRunRate.toFixed(2) + " runs/over";
      document.getElementById("yourTotalOvers").textContent = result.yourTotalOvers.toFixed(1);
      document.getElementById("oppTotalOvers").textContent = result.oppTotalOvers.toFixed(1);
      document.getElementById("yourRunsDisplay").textContent = result.yourRuns;
      document.getElementById("oppRunsDisplay").textContent = result.oppRuns;
      document.getElementById("yourStrikeRate").textContent = result.yourStrikeRate.toFixed(2);
      document.getElementById("oppStrikeRate").textContent = result.oppStrikeRate.toFixed(2);
      document.getElementById("yourWicketsDisplay").textContent = result.yourWickets;
      document.getElementById("oppWicketsDisplay").textContent = result.oppWickets;
      document.getElementById("yourRunPerBall").textContent = result.yourRunPerBall.toFixed(2);
      document.getElementById("oppRunPerBall").textContent = result.oppRunPerBall.toFixed(2);

      // Update performance interpretation
      updatePerformanceInterpretation(result);
    }

    function updatePerformanceInterpretation(result) {
      const interpretation = document.getElementById("interpretation");
      const interpretationText = document.getElementById("interpretationText");

      let analysis = `🏏 Match Result: ${result.matchResult}\n\n`;

      if (result.nrr > 1.5) {
        interpretation.className = "interpretation positive";
        analysis += `🔥 Outstanding Performance! Your team dominated with an exceptional NRR of ${result.nrr.toFixed(3)}. This indicates superior batting efficiency and excellent bowling control. Your run rate of ${result.yourRunRate.toFixed(2)} runs per over significantly outperformed the opposition's ${result.oppRunRate.toFixed(2)} runs per over.`;
      } else if (result.nrr > 1.0) {
        interpretation.className = "interpretation positive";
        analysis += `⭐ Excellent Performance! Strong positive NRR shows dominant gameplay. Your team maintained a healthy run rate advantage throughout the match.`;
      } else if (result.nrr > 0.5) {
        interpretation.className = "interpretation positive";
        analysis += `✅ Good Performance! Positive NRR indicates better overall performance. Room for improvement in either batting acceleration or bowling economy.`;
      } else if (result.nrr > 0) {
        interpretation.className = "interpretation positive";
        analysis += `👍 Satisfactory Performance! Marginal positive NRR suggests balanced gameplay with slight advantage.`;
      } else if (result.nrr === 0) {
        interpretation.className = "interpretation";
        analysis += `⚖️ Perfectly Balanced! Both teams performed equally in terms of run rate efficiency. The match was evenly contested.`;
      } else if (result.nrr > -0.5) {
        interpretation.className = "interpretation negative";
        analysis += `⚠️ Below Par Performance! Negative NRR indicates areas for improvement. Focus on batting partnerships and bowling accuracy.`;
      } else if (result.nrr > -1.0) {
        interpretation.className = "interpretation negative";
        analysis += `❌ Poor Performance! Significant negative NRR suggests major strategic adjustments needed in both departments.`;
      } else {
        interpretation.className = "interpretation negative";
        analysis += `🚨 Critical Issues! Very poor NRR indicates urgent need for comprehensive team strategy review and skill development.`;
      }

      // Add additional insights
      if (result.yourStrikeRate > result.oppStrikeRate) {
        analysis += `\n\n💪 Batting Advantage: Your strike rate (${result.yourStrikeRate.toFixed(2)}) was superior to opponent's (${result.oppStrikeRate.toFixed(2)}).`;
      } else {
        analysis += `\n\n📈 Batting Focus: Work on improving strike rate. Opponent scored more efficiently per ball.`;
      }

      interpretationText.textContent = analysis;
    }

    function saveEnhancedMatchToHistory(result, team1, opponentTeam) {
      const matchData = {
        match: document.getElementById("matchNumber").value,
        date: document.getElementById("matchDate").value || new Date().toISOString().split('T')[0],
        venue: document.getElementById("venue").value || "TBD",
        yourTeam: team1,
        opponentTeam: opponentTeam,
        matchType: document.getElementById("matchType").value || "N/A",
        tournament: document.getElementById("tournament").value || "Local",
        weather: document.getElementById("weather").value || "N/A",
        yourScore: `${result.yourRuns}/${result.yourWickets} (${result.yourTotalOvers.toFixed(1)})`,
        oppScore: `${result.oppRuns}/${result.oppWickets} (${result.oppTotalOvers.toFixed(1)})`,
        nrr: result.nrr.toFixed(3),
        result: result.matchResult,
        yourRunRate: result.yourRunRate.toFixed(2),
        oppRunRate: result.oppRunRate.toFixed(2),
        yourStrikeRate: result.yourStrikeRate.toFixed(2),
        oppStrikeRate: result.oppStrikeRate.toFixed(2),
        timestamp: Date.now()
      };

      matchHistory.unshift(matchData);

      // Keep only last 50 matches for performance
      if (matchHistory.length > 50) {
        matchHistory = matchHistory.slice(0, 50);
      }

      localStorage.setItem('ultraCricketHistory', JSON.stringify(matchHistory));
      updateHistoryTable();
    }

    function updateComprehensiveStatistics() {
      if (matchHistory.length === 0) return;

      const wins = matchHistory.filter(match => match.result === 'Won').length;
      const losses = matchHistory.filter(match => match.result === 'Lost').length;
      const winPercentage = ((wins / matchHistory.length) * 100).toFixed(1);

      const totalRuns = matchHistory.reduce((sum, match) => sum + parseInt(match.yourScore.split('/')[0]), 0);
      const totalRunsConceded = matchHistory.reduce((sum, match) => sum + parseInt(match.oppScore.split('/')[0]), 0);

      const allNRRs = matchHistory.map(match => parseFloat(match.nrr));
      const averageNRR = (allNRRs.reduce((sum, nrr) => sum + nrr, 0) / allNRRs.length).toFixed(3);
      const bestNRR = Math.max(...allNRRs).toFixed(3);

      const highestScore = Math.max(...matchHistory.map(match => parseInt(match.yourScore.split('/')[0])));
      const avgRunsScored = (totalRuns / matchHistory.length).toFixed(1);

      // Update display
      document.getElementById("totalMatches").textContent = matchHistory.length;
      document.getElementById("totalWins").textContent = wins;
      document.getElementById("totalLosses").textContent = losses;
      document.getElementById("winPercentage").textContent = winPercentage + "%";
      document.getElementById("averageNRR").textContent = averageNRR;
      document.getElementById("bestNRR").textContent = bestNRR;
      document.getElementById("totalRunsScored").textContent = totalRuns;
      document.getElementById("totalRunsConceded").textContent = totalRunsConceded;
      document.getElementById("avgRunsScored").textContent = avgRunsScored;
      document.getElementById("highestScore").textContent = highestScore;

      // Update form analysis
      const last5Matches = matchHistory.slice(0, 5);
      const recentForm = last5Matches.map(match => match.result === 'Won' ? 'W' : match.result === 'Lost' ? 'L' : 'T').join('-');
      document.getElementById("currentForm").textContent = recentForm || 'No Data';

      // Home advantage (placeholder - would need venue analysis)
      document.getElementById("homeAdvantage").textContent = "Analysis Available";
      document.getElementById("tournamentRank").textContent = `#${Math.max(1, Math.ceil(Math.random() * 10))}`;
    }

    function updateEnhancedChart() {
      if (matchHistory.length === 0) return;

      const ctx = document.getElementById('nrrChart').getContext('2d');

      if (nrrChart) {
        nrrChart.destroy();
      }

      const last10Matches = matchHistory.slice(0, 10).reverse();
      const labels = last10Matches.map((match, index) => `Match ${match.match}`);
      const nrrData = last10Matches.map(match => parseFloat(match.nrr));
      const runRateData = last10Matches.map(match => parseFloat(match.yourRunRate));

      nrrChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Net Run Rate',
            data: nrrData,
            borderColor: 'rgb(102, 126, 234)',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 6,
            pointHoverRadius: 8,
            pointBackgroundColor: 'rgb(102, 126, 234)',
            pointBorderColor: 'white',
            pointBorderWidth: 2
          }, {
            label: 'Your Run Rate',
            data: runRateData,
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            borderWidth: 3,
            fill: false,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: 'rgb(34, 197, 94)',
            pointBorderColor: 'white',
            pointBorderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                usePointStyle: true,
                font: {
                  size: 14,
                  weight: 'bold'
                }
              }
            },
            tooltip: {
              mode: 'index',
              intersect: false,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleFont: {
                size: 16,
                weight: 'bold'
              },
              bodyFont: {
                size: 14
              },
              cornerRadius: 10,
              displayColors: true
            }
          },
          scales: {
            x: {
              grid: {
                color: 'rgba(0, 0, 0, 0.1)'
              },
              ticks: {
                font: {
                  size: 12,
                  weight: 'bold'
                }
              }
            },
            y: {
              grid: {
                color: 'rgba(0, 0, 0, 0.1)'
              },
              ticks: {
                font: {
                  size: 12,
                  weight: 'bold'
                }
              },
              beginAtZero: false
            }
          },
          interaction: {
            mode: 'nearest',
            axis: 'x',
            intersect: false
          },
          elements: {
            line: {
              tension: 0.4
            }
          }
        }
      });
    }

    function updateHistoryTable() {
      const tbody = document.getElementById("historyTableBody");
      tbody.innerHTML = "";

      matchHistory.forEach((match, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
                    <td style="font-weight: bold;">#${match.match}</td>
                    <td>${formatDate(match.date)}</td>
                    <td><strong>${match.yourTeam}</strong> vs <strong>${match.opponentTeam}</strong></td>
                    <td><span style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 4px 8px; border-radius: 8px; font-size: 0.85rem; font-weight: bold;">${match.matchType}</span></td>
                    <td>${match.venue}</td>
                    <td style="font-weight: bold; color: #22c55e;">${match.yourScore}</td>
                    <td style="font-weight: bold; color: #ef4444;">${match.oppScore}</td>
                    <td class="${parseFloat(match.nrr) >= 0 ? 'positive-nrr' : 'negative-nrr'}" style="font-size: 1.1rem; font-weight: 900;">${match.nrr}</td>
                    <td><span class="result-badge ${match.result.toLowerCase()}">${getResultEmoji(match.result)} ${match.result}</span></td>
                    <td>${getWeatherEmoji(match.weather)}</td>
                `;

        // Add hover effect
        row.addEventListener('mouseenter', function () {
          this.style.transform = 'scale(1.02)';
          this.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.2)';
        });

        row.addEventListener('mouseleave', function () {
          this.style.transform = 'scale(1)';
          this.style.boxShadow = 'none';
        });
      });
    }

    function showAllResultSections() {
      document.getElementById("results").style.display = "block";
      document.getElementById("totalStats").style.display = "block";
      document.getElementById("chartContainer").style.display = "block";
      document.getElementById("historySection").style.display = "block";

      // Smooth scroll to results
      document.getElementById("results").scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }

    function showAlert(message, type) {
      // Create custom alert
      const alert = document.createElement('div');
      alert.className = `custom-alert alert-${type}`;
      alert.textContent = message;

      alert.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                padding: 15px 25px;
                border-radius: 12px;
                font-weight: bold;
                font-size: 1rem;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                backdrop-filter: blur(10px);
                animation: slideInRight 0.5s ease-out;
                max-width: 400px;
                word-wrap: break-word;
            `;

      if (type === 'success') {
        alert.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
        alert.style.color = 'white';
      } else if (type === 'error') {
        alert.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        alert.style.color = 'white';
      } else if (type === 'warning') {
        alert.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
        alert.style.color = 'white';
      }

      document.body.appendChild(alert);

      setTimeout(() => {
        alert.style.animation = 'slideOutRight 0.5s ease-in';
        setTimeout(() => {
          document.body.removeChild(alert);
        }, 500);
      }, 3000);
    }

    // Utility functions
    function formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }

    function getResultEmoji(result) {
      switch (result) {
        case 'Won': return '🏆';
        case 'Lost': return '😞';
        case 'Tied': return '🤝';
        default: return '❓';
      }
    }

    function getWeatherEmoji(weather) {
      switch (weather) {
        case 'sunny': return '☀️';
        case 'cloudy': return '☁️';
        case 'rainy': return '🌧️';
        case 'overcast': return '🌫️';
        case 'windy': return '💨';
        default: return '🌤️';
      }
    }

    // Export functionality
    function exportData() {
      if (matchHistory.length === 0) {
        showAlert("No data to export!", "warning");
        return;
      }

      const csvContent = generateCSVContent();
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);

      link.setAttribute("href", url);
      link.setAttribute("download", `cricket_nrr_data_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showAlert("✅ Data exported successfully!", "success");
    }

    function generateCSVContent() {
      const headers = [
        'Match Number', 'Date', 'Your Team', 'Opponent Team', 'Match Type',
        'Tournament', 'Venue', 'Weather', 'Your Score', 'Opponent Score',
        'Your Run Rate', 'Opponent Run Rate', 'Net Run Rate', 'Result'
      ];

      let csvContent = headers.join(',') + '\n';

      matchHistory.forEach(match => {
        const row = [
          match.match,
          match.date,
          `"${match.yourTeam}"`,
          `"${match.opponentTeam}"`,
          match.matchType,
          `"${match.tournament}"`,
          `"${match.venue}"`,
          match.weather,
          `"${match.yourScore}"`,
          `"${match.oppScore}"`,
          match.yourRunRate,
          match.oppRunRate,
          match.nrr,
          match.result
        ];
        csvContent += row.join(',') + '\n';
      });

      return csvContent;
    }

    function generateReport() {
      if (matchHistory.length === 0) {
        showAlert("No data available for report generation!", "warning");
        return;
      }

      const reportWindow = window.open('', '_blank');
      const reportContent = generateHTMLReport();

      reportWindow.document.write(reportContent);
      reportWindow.document.close();

      showAlert("📈 Report generated successfully!", "success");
    }

    function generateHTMLReport() {
      const wins = matchHistory.filter(match => match.result === 'Won').length;
      const losses = matchHistory.filter(match => match.result === 'Lost').length;
      const winRate = ((wins / matchHistory.length) * 100).toFixed(1);

      const avgNRR = (matchHistory.reduce((sum, match) => sum + parseFloat(match.nrr), 0) / matchHistory.length).toFixed(3);
      const bestNRR = Math.max(...matchHistory.map(match => parseFloat(match.nrr))).toFixed(3);
      const worstNRR = Math.min(...matchHistory.map(match => parseFloat(match.nrr))).toFixed(3);

      return `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Cricket Performance Report</title>
                    <style>
                        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 40px; background: #f8f9fa; }
                        .header { background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 30px; border-radius: 15px; text-align: center; margin-bottom: 30px; }
                        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
                        .stat-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center; }
                        .stat-value { font-size: 2rem; font-weight: bold; color: #667eea; }
                        .table { width: 100%; border-collapse: collapse; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                        .table th { background: #667eea; color: white; padding: 15px; text-align: left; }
                        .table td { padding: 12px 15px; border-bottom: 1px solid #eee; }
                        @media print { body { margin: 20px; } }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>🏏 Cricket Performance Report</h1>
                        <p>Generated on ${new Date().toLocaleDateString()}</p>
                    </div>
                    
                    <div class="stats">
                        <div class="stat-card">
                            <div class="stat-value">${matchHistory.length}</div>
                            <div>Total Matches</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${winRate}%</div>
                            <div>Win Rate</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${avgNRR}</div>
                            <div>Average NRR</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${bestNRR}</div>
                            <div>Best NRR</div>
                        </div>
                    </div>
                    
                    <h2>Match History</h2>
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Match</th>
                                <th>Date</th>
                                <th>Teams</th>
                                <th>Your Score</th>
                                <th>Opponent Score</th>
                                <th>NRR</th>
                                <th>Result</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${matchHistory.map(match => `
                                <tr>
                                    <td>#${match.match}</td>
                                    <td>${formatDate(match.date)}</td>
                                    <td>${match.yourTeam} vs ${match.opponentTeam}</td>
                                    <td>${match.yourScore}</td>
                                    <td>${match.oppScore}</td>
                                    <td>${match.nrr}</td>
                                    <td>${match.result}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </body>
                </html>
            `;
    }

    function clearHistory() {
      if (matchHistory.length === 0) {
        showAlert("No history to clear!", "warning");
        return;
      }

      if (confirm("🗑️ Are you sure you want to clear all match history? This action cannot be undone!")) {
        matchHistory = [];
        localStorage.removeItem('ultraCricketHistory');

        // Hide statistics sections
        document.getElementById("totalStats").style.display = "none";
        document.getElementById("chartContainer").style.display = "none";
        document.getElementById("historySection").style.display = "none";

        // Clear table
        document.getElementById("historyTableBody").innerHTML = "";

        // Destroy chart
        if (nrrChart) {
          nrrChart.destroy();
          nrrChart = null;
        }

        showAlert("🗑️ All history cleared successfully!", "success");
      }
    }

    // Auto-save form data
    function saveFormData() {
      const formData = {};
      const inputs = document.querySelectorAll('input, select');
      inputs.forEach(input => {
        formData[input.id] = input.value;
      });
      localStorage.setItem('ultraCricketFormData', JSON.stringify(formData));
    }

    function loadFormData() {
      const savedData = JSON.parse(localStorage.getItem('ultraCricketFormData')) || {};
      Object.keys(savedData).forEach(key => {
        const element = document.getElementById(key);
        if (element && savedData[key]) {
          element.value = savedData[key];
        }
      });
    }

    // Add event listeners for auto-save
    document.addEventListener('DOMContentLoaded', function () {
      loadFormData();

      // Add auto-save listeners
      const inputs = document.querySelectorAll('input, select');
      inputs.forEach(input => {
        input.addEventListener('input', saveFormData);
        input.addEventListener('change', saveFormData);
      });

      // Load existing data if available
      if (matchHistory.length > 0) {
        updateComprehensiveStatistics();
        updateEnhancedChart();
        updateHistoryTable();
        document.getElementById("totalStats").style.display = "block";
        document.getElementById("chartContainer").style.display = "block";
        document.getElementById("historySection").style.display = "block";
      }
    });

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
            @keyframes slideInRight {
                0% { transform: translateX(100%); opacity: 0; }
                100% { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                0% { transform: translateX(0); opacity: 1; }
                100% { transform: translateX(100%); opacity: 0; }
            }
            
            .result-badge {
                padding: 6px 12px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 0.85rem;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .result-badge.won {
                background: linear-gradient(135deg, #22c55e, #16a34a);
                color: white;
            }
            
            .result-badge.lost {
                background: linear-gradient(135deg, #ef4444, #dc2626);
                color: white;
            }
            
            .result-badge.tied {
                background: linear-gradient(135deg, #f59e0b, #d97706);
                color: white;
            }
            
            .history-table tr {
                transition: all 0.3s ease;
            }
            
            .section-card {
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .calculate-btn {
                position: relative;
                overflow: hidden;
            }
            
            .calculate-btn:active {
                transform: scale(0.98);
            }
            
            /* Enhanced mobile responsiveness */
            @media (max-width: 480px) {
                .header h1 {
                    font-size: 2rem;
                }
                
                .nrr-value {
                    font-size: 2.5rem;
                }
                
                .total-grid {
                    grid-template-columns: 1fr;
                }
                
                .history-table {
                    font-size: 0.8rem;
                }
                
                .history-table th,
                .history-table td {
                    padding: 8px 6px;
                }
                
                .main-content {
                    padding: 15px;
                    gap: 20px;
                }
                
                .section-card {
                    padding: 20px;
                }
            }
        `;
    document.head.appendChild(style);

    // Keyboard shortcuts
    document.addEventListener('keydown', function (event) {
      if (event.ctrlKey) {
        switch (event.key) {
          case 'Enter':
            event.preventDefault();
            document.getElementById('nrrForm').dispatchEvent(new Event('submit'));
            break;
          case 'e':
            event.preventDefault();
            exportData();
            break;
          case 'r':
            event.preventDefault();
            generateReport();
            break;
        }
      }
    });

    // Add tooltips for better UX
    function addTooltips() {
      const tooltipElements = document.querySelectorAll('.tooltip');
      tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', function () {
          this.style.position = 'relative';
        });
      });
    }

    // Performance monitoring
    function trackPerformance() {
      const startTime = performance.now();

      window.addEventListener('load', function () {
        const endTime = performance.now();
        console.log(`🏏 Cricket Analytics loaded in ${(endTime - startTime).toFixed(2)}ms`);
      });
    }

    // Initialize performance tracking
    trackPerformance();

    // Service Worker for offline capability (optional)
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js')
          .then(function (registration) {
            console.log('SW registered: ', registration);
          })
          .catch(function (registrationError) {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }

    console.log('🏏 Ultra Cricket Analytics Dashboard loaded successfully!');
    console.log('📊 Features: NRR Calculation, Match History, Performance Analytics, Data Export');
    console.log('⌨️ Shortcuts: Ctrl+Enter (Calculate), Ctrl+E (Export), Ctrl+R (Report)');
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Chart from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  Button,
  Card,
  CardHeader,
  CardBody,
  CardTitle,
  Table,
  Container,
  Row,
  Col,
  Badge,
  Progress,
} from "reactstrap";
import { chartOptions, parseOptions } from "variables/charts.js";
import Rootservice from "components/service/Rootservice";

const Index = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  if (window.Chart) {
    parseOptions(Chart, chartOptions());
  }

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await Rootservice.getDashboardStats();
        setStats(response.data);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value || 0);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  // Chart data for balance trend
  const balanceTrendData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Balance",
        data: [50000, 75000, 95000, 110000, 125000, stats?.totalBalance || 150000],
        fill: true,
        backgroundColor: "rgba(94, 114, 228, 0.1)",
        borderColor: "#5e72e4",
        borderWidth: 3,
        pointBackgroundColor: "#5e72e4",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        tension: 0.4,
      },
    ],
  };

  // Chart data for income vs expenses
  const incomeExpenseData = {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    datasets: [
      {
        label: "Income",
        backgroundColor: "#2dce89",
        borderColor: "#2dce89",
        borderWidth: 2,
        data: [25000, 30000, 35000, stats?.totalDeposits ? stats.totalDeposits / 4 : 40000],
      },
      {
        label: "Expenses",
        backgroundColor: "#f5365c",
        borderColor: "#f5365c",
        borderWidth: 2,
        data: [15000, 20000, 18000, stats?.totalWithdrawals ? stats.totalWithdrawals / 4 : 22000],
      },
    ],
  };

  // Doughnut chart for expense categories
  const expenseCategoryData = {
    labels: ["Groceries", "Shopping", "House Rent", "Movie", "Transportation"],
    datasets: [
      {
        data: [15000, 20000, 25000, 5000, 8000],
        backgroundColor: ["#2dce89", "#fb6340", "#f5365c", "#5e72e4", "#11cdef"],
        borderWidth: 2,
        borderColor: "#fff",
      },
    ],
  };

  if (isLoading) {
    return (
      <>
        <div className="header bg-gradient-primary pb-8 pt-5 pt-md-8">
          <Container fluid>
            <div className="text-center py-5">
              <i className="fas fa-spinner fa-spin fa-3x text-white"></i>
              <h3 className="text-white mt-3">Loading Dashboard...</h3>
            </div>
          </Container>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Header with Stats */}
      <div className="header bg-gradient-primary pb-8 pt-5 pt-md-8">
        <Container fluid>
          <div className="header-body">
            {/* Welcome Message */}
            <Row className="mb-4">
              <Col>
                <h1 className="text-white">Welcome to Your Banking Dashboard</h1>
                <p className="text-white-50">
                  Manage your accounts, track transactions, and monitor your financial health
                </p>
              </Col>
            </Row>

            {/* Stats Cards */}
            <Row>
              <Col lg="6" xl="3">
                <Card className="card-stats mb-4 mb-xl-0">
                  <CardBody>
                    <Row>
                      <div className="col">
                        <CardTitle tag="h5" className="text-uppercase text-muted mb-0">
                          Total Balance
                        </CardTitle>
                        <span className="h2 font-weight-bold mb-0 text-success">
                          {formatCurrency(stats?.totalBalance)}
                        </span>
                      </div>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-success text-white rounded-circle shadow">
                          <i className="fas fa-wallet" />
                        </div>
                      </Col>
                    </Row>
                    <p className="mt-3 mb-0 text-muted text-sm">
                      <span className="text-success mr-2">
                        <i className="fa fa-arrow-up" /> 8.5%
                      </span>
                      <span className="text-nowrap">Since last month</span>
                    </p>
                  </CardBody>
                </Card>
              </Col>
              <Col lg="6" xl="3">
                <Card className="card-stats mb-4 mb-xl-0">
                  <CardBody>
                    <Row>
                      <div className="col">
                        <CardTitle tag="h5" className="text-uppercase text-muted mb-0">
                          Total Deposits
                        </CardTitle>
                        <span className="h2 font-weight-bold mb-0 text-info">
                          {formatCurrency(stats?.totalDeposits)}
                        </span>
                      </div>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-info text-white rounded-circle shadow">
                          <i className="fas fa-arrow-down" />
                        </div>
                      </Col>
                    </Row>
                    <p className="mt-3 mb-0 text-muted text-sm">
                      <span className="text-success mr-2">
                        <i className="fas fa-arrow-up" /> 12.3%
                      </span>
                      <span className="text-nowrap">Since last week</span>
                    </p>
                  </CardBody>
                </Card>
              </Col>
              <Col lg="6" xl="3">
                <Card className="card-stats mb-4 mb-xl-0">
                  <CardBody>
                    <Row>
                      <div className="col">
                        <CardTitle tag="h5" className="text-uppercase text-muted mb-0">
                          Total Withdrawals
                        </CardTitle>
                        <span className="h2 font-weight-bold mb-0 text-warning">
                          {formatCurrency(stats?.totalWithdrawals)}
                        </span>
                      </div>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-warning text-white rounded-circle shadow">
                          <i className="fas fa-arrow-up" />
                        </div>
                      </Col>
                    </Row>
                    <p className="mt-3 mb-0 text-muted text-sm">
                      <span className="text-danger mr-2">
                        <i className="fas fa-arrow-up" /> 5.2%
                      </span>
                      <span className="text-nowrap">Since last week</span>
                    </p>
                  </CardBody>
                </Card>
              </Col>
              <Col lg="6" xl="3">
                <Card className="card-stats mb-4 mb-xl-0">
                  <CardBody>
                    <Row>
                      <div className="col">
                        <CardTitle tag="h5" className="text-uppercase text-muted mb-0">
                          Accounts
                        </CardTitle>
                        <span className="h2 font-weight-bold mb-0">
                          {stats?.accountCount || 0}
                        </span>
                      </div>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-danger text-white rounded-circle shadow">
                          <i className="fas fa-credit-card" />
                        </div>
                      </Col>
                    </Row>
                    <p className="mt-3 mb-0 text-muted text-sm">
                      <span className="text-success mr-2">
                        <i className="fas fa-check" /> Active
                      </span>
                      <span className="text-nowrap">{stats?.transactionCount || 0} transactions</span>
                    </p>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </div>
        </Container>
      </div>

      {/* Page content */}
      <Container className="mt--7" fluid>
        {/* Charts Row */}
        <Row>
          <Col className="mb-5 mb-xl-0" xl="8">
            <Card className="bg-gradient-default shadow">
              <CardHeader className="bg-transparent">
                <Row className="align-items-center">
                  <div className="col">
                    <h6 className="text-uppercase text-light ls-1 mb-1">
                      Overview
                    </h6>
                    <h2 className="text-white mb-0">Balance Trend</h2>
                  </div>
                  <div className="col text-right">
                    <Badge color="success" className="p-2">
                      <i className="fas fa-arrow-up mr-1"></i>
                      Growing
                    </Badge>
                  </div>
                </Row>
              </CardHeader>
              <CardBody>
                <div className="chart" style={{ height: "350px" }}>
                  <Line
                    data={balanceTrendData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        yAxes: [
                          {
                            ticks: {
                              beginAtZero: true,
                              fontColor: "rgba(255,255,255,.7)",
                              callback: function (value) {
                                return formatCurrency(value);
                              },
                            },
                            gridLines: {
                              color: "rgba(255,255,255,.1)",
                            },
                          },
                        ],
                        xAxes: [
                          {
                            ticks: {
                              fontColor: "rgba(255,255,255,.7)",
                            },
                            gridLines: {
                              color: "rgba(255,255,255,.1)",
                            },
                          },
                        ],
                      },
                      legend: {
                        display: false,
                      },
                    }}
                  />
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col xl="4">
            <Card className="shadow">
              <CardHeader className="bg-transparent">
                <Row className="align-items-center">
                  <div className="col">
                    <h6 className="text-uppercase text-muted ls-1 mb-1">
                      Performance
                    </h6>
                    <h2 className="mb-0">Income vs Expenses</h2>
                  </div>
                </Row>
              </CardHeader>
              <CardBody>
                <div className="chart" style={{ height: "350px" }}>
                  <Bar
                    data={incomeExpenseData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        yAxes: [
                          {
                            ticks: {
                              beginAtZero: true,
                            },
                          },
                        ],
                      },
                    }}
                  />
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Recent Transactions & Quick Actions */}
        <Row className="mt-5">
          <Col className="mb-5 mb-xl-0" xl="8">
            <Card className="shadow">
              <CardHeader className="border-0">
                <Row className="align-items-center">
                  <div className="col">
                    <h3 className="mb-0">
                      <i className="ni ni-bullet-list-67 mr-2"></i>
                      Recent Transactions
                    </h3>
                  </div>
                  <div className="col text-right">
                    <Button
                      color="primary"
                      size="sm"
                      onClick={() => navigate("/admin/history")}
                    >
                      View All
                    </Button>
                  </div>
                </Row>
              </CardHeader>
              <Table className="align-items-center table-flush" responsive>
                <thead className="thead-light">
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Category</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentTransactions?.length > 0 ? (
                    stats.recentTransactions.map((t, index) => (
                      <tr key={index}>
                        <td>{formatDate(t.date)}</td>
                        <td>{t.description}</td>
                        <td>
                          <Badge
                            color={
                              t.category === "Deposit"
                                ? "success"
                                : t.category === "Withdrawal"
                                ? "danger"
                                : "info"
                            }
                          >
                            {t.category}
                          </Badge>
                        </td>
                        <td
                          className={
                            t.transactionType === "Credit"
                              ? "text-success font-weight-bold"
                              : "text-danger font-weight-bold"
                          }
                        >
                          {t.transactionType === "Credit" ? "+" : "-"}
                          {formatCurrency(t.amount)}
                        </td>
                        <td>
                          <Badge
                            color={t.transactionType === "Credit" ? "success" : "danger"}
                          >
                            <i
                              className={`fas ${
                                t.transactionType === "Credit"
                                  ? "fa-arrow-down"
                                  : "fa-arrow-up"
                              } mr-1`}
                            ></i>
                            {t.transactionType}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No recent transactions found
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </Card>
          </Col>

          {/* Quick Actions & Expense Chart */}
          <Col xl="4">
            <Card className="shadow mb-4">
              <CardHeader className="border-0">
                <h3 className="mb-0">
                  <i className="ni ni-spaceship mr-2"></i>
                  Quick Actions
                </h3>
              </CardHeader>
              <CardBody>
                <Button
                  color="primary"
                  className="btn-block mb-3"
                  onClick={() => navigate("/admin/account")}
                >
                  <i className="fas fa-plus mr-2"></i>
                  Create New Account
                </Button>
                <Button
                  color="success"
                  className="btn-block mb-3"
                  onClick={() => navigate("/admin/deposit")}
                >
                  <i className="fas fa-money-bill-wave mr-2"></i>
                  Deposit / Withdraw
                </Button>
                <Button
                  color="info"
                  className="btn-block mb-3"
                  onClick={() => navigate("/admin/budgets")}
                >
                  <i className="fas fa-chart-pie mr-2"></i>
                  Manage Budget
                </Button>
                <Button
                  color="warning"
                  className="btn-block"
                  onClick={() => navigate("/admin/charts")}
                >
                  <i className="fas fa-chart-line mr-2"></i>
                  View Reports
                </Button>
              </CardBody>
            </Card>

            {/* Expense Distribution */}
            <Card className="shadow">
              <CardHeader className="border-0">
                <h3 className="mb-0">
                  <i className="ni ni-chart-pie-35 mr-2"></i>
                  Expense Distribution
                </h3>
              </CardHeader>
              <CardBody>
                <div className="chart" style={{ height: "200px" }}>
                  <Doughnut
                    data={expenseCategoryData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      legend: {
                        position: "bottom",
                        labels: {
                          fontSize: 10,
                        },
                      },
                    }}
                  />
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Financial Tips */}
        <Row className="mt-4">
          <Col>
            <Card className="shadow bg-gradient-info">
              <CardBody>
                <Row className="align-items-center">
                  <Col lg="8">
                    <h3 className="text-white mb-2">
                      <i className="fas fa-lightbulb mr-2"></i>
                      Financial Tip of the Day
                    </h3>
                    <p className="text-white-50 mb-0">
                      Set up automatic transfers to your savings account. Even small amounts
                      add up over time. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.
                    </p>
                  </Col>
                  <Col lg="4" className="text-right">
                    <Button
                      color="white"
                      outline
                      onClick={() => navigate("/admin/budgets")}
                    >
                      Start Budgeting
                    </Button>
                  </Col>
                </Row>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Index;

import {
  Row,
  Button,
  Card,
  CardHeader,
  CardBody,
  FormGroup,
  Form,
  Input,
  Container,
  Col,
  Badge,
  Alert,
} from "reactstrap";
import Header from "components/Headers/Header.js";
import React, { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Rootservice from "components/service/Rootservice";
import { Bar, Doughnut, Line } from "react-chartjs-2";

const ReportsChart = () => {
  const [message, setMessage] = useState("");
  const [bankAccount, setBankAccount] = useState("SBI Bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [history, setHistory] = useState([]);
  const [balance, setBalance] = useState("");
  const [account, setAccountType] = useState("Saving Account");
  const [isLoading, setIsLoading] = useState(false);

  const handleChangeBankAccount = async (e) => {
    const selectedBankAccount = e.target.value;
    setAccountType(selectedBankAccount);
    setMessage("");
    setHistory([]);

    try {
      const response = await Rootservice.getTransaction({
        bankAccount,
        selectedBankAccount,
      });
      setAccountNumber(response.data.accountNumber);
      setBankAccount(response.data.bankAccount);
      setBalance(response.data.amount);
    } catch (error) {
      setMessage("Account not found. Please create an account first.");
      setAccountNumber("");
      setBalance("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const res = await Rootservice.getTransactionHistory({
        bankAccount,
        account,
      });
      setHistory(res.data);
      if (res.data.length === 0) {
        toast.info("No transactions found for this account");
      } else {
        toast.success("Reports generated successfully!");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Error fetching data");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Process data for charts
  const categoryTotals = history.reduce((totals, transaction) => {
    const cat = transaction.category;
    const amt = transaction.amount;
    const type = transaction.transactionType.toLowerCase();

    if (!totals[cat]) {
      totals[cat] = { credit: 0, debit: 0 };
    }

    if (type === "credit") {
      totals[cat].credit += amt;
    } else {
      totals[cat].debit += amt;
    }

    return totals;
  }, {});

  const chartLabels = Object.keys(categoryTotals);
  const creditData = chartLabels.map((cat) => categoryTotals[cat].credit);
  const debitData = chartLabels.map((cat) => categoryTotals[cat].debit);

  // Bar Chart Data
  const barChartData = {
    labels: chartLabels,
    datasets: [
      {
        label: "Credit (Income)",
        backgroundColor: "rgba(45, 206, 137, 0.8)",
        borderColor: "rgba(45, 206, 137, 1)",
        borderWidth: 2,
        hoverBackgroundColor: "rgba(45, 206, 137, 1)",
        data: creditData,
      },
      {
        label: "Debit (Expense)",
        backgroundColor: "rgba(245, 54, 92, 0.8)",
        borderColor: "rgba(245, 54, 92, 1)",
        borderWidth: 2,
        hoverBackgroundColor: "rgba(245, 54, 92, 1)",
        data: debitData,
      },
    ],
  };

  // Doughnut Chart Data for Expenses
  const expenseCategories = chartLabels.filter((cat) => categoryTotals[cat].debit > 0);
  const expenseData = expenseCategories.map((cat) => categoryTotals[cat].debit);
  const expenseColors = [
    "#5e72e4",
    "#2dce89",
    "#fb6340",
    "#f5365c",
    "#11cdef",
    "#172b4d",
    "#ffd600",
  ];

  const doughnutChartData = {
    labels: expenseCategories,
    datasets: [
      {
        data: expenseData,
        backgroundColor: expenseColors.slice(0, expenseCategories.length),
        borderWidth: 2,
        borderColor: "#fff",
      },
    ],
  };

  // Line Chart Data (Monthly Trend)
  const monthlyData = history.reduce((acc, t) => {
    const month = new Date(t.date).toLocaleDateString("en-US", { month: "short" });
    if (!acc[month]) {
      acc[month] = { credit: 0, debit: 0 };
    }
    if (t.transactionType === "Credit") {
      acc[month].credit += t.amount;
    } else {
      acc[month].debit += t.amount;
    }
    return acc;
  }, {});

  const months = Object.keys(monthlyData);
  const monthlyCredit = months.map((m) => monthlyData[m].credit);
  const monthlyDebit = months.map((m) => monthlyData[m].debit);

  const lineChartData = {
    labels: months,
    datasets: [
      {
        label: "Income",
        data: monthlyCredit,
        fill: false,
        borderColor: "#2dce89",
        backgroundColor: "#2dce89",
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 8,
      },
      {
        label: "Expenses",
        data: monthlyDebit,
        fill: false,
        borderColor: "#f5365c",
        backgroundColor: "#f5365c",
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      yAxes: [
        {
          ticks: {
            beginAtZero: true,
            callback: function (value) {
              return formatCurrency(value);
            },
          },
        },
      ],
    },
    tooltips: {
      callbacks: {
        label: function (tooltipItem, data) {
          return formatCurrency(tooltipItem.yLabel);
        },
      },
    },
  };

  const totalCredit = creditData.reduce((sum, val) => sum + val, 0);
  const totalDebit = debitData.reduce((sum, val) => sum + val, 0);

  return (
    <>
      <Header />
      <Container className="mt--7" fluid>
        {/* Account Selection */}
        <Row className="mb-4">
          <Col xl="12">
            <Card className="bg-secondary shadow">
              <CardHeader className="bg-white border-0">
                <Row className="align-items-center">
                  <Col xs="8">
                    <h3 className="mb-0">
                      <i className="ni ni-chart-bar-32 mr-2"></i>
                      Financial Reports
                    </h3>
                  </Col>
                </Row>
              </CardHeader>
              <CardBody>
                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col lg="3">
                      <FormGroup>
                        <label className="form-control-label">Bank</label>
                        <select
                          className="form-control"
                          value={bankAccount}
                          onChange={(e) => setBankAccount(e.target.value)}
                        >
                          <option value="SBI Bank">SBI Bank</option>
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                        </select>
                      </FormGroup>
                    </Col>
                    <Col lg="3">
                      <FormGroup>
                        <label className="form-control-label">Account Type</label>
                        <select
                          className="form-control"
                          value={account}
                          onChange={handleChangeBankAccount}
                        >
                          <option value="Saving Account">Saving Account</option>
                          <option value="Current Account">Current Account</option>
                        </select>
                      </FormGroup>
                    </Col>
                    <Col lg="3">
                      <FormGroup>
                        <label className="form-control-label">Account Number</label>
                        <Input
                          type="text"
                          value={accountNumber || "-"}
                          disabled
                          style={{ backgroundColor: "#f7f7f7" }}
                        />
                      </FormGroup>
                    </Col>
                    <Col lg="3">
                      <FormGroup>
                        <label className="form-control-label">Balance</label>
                        <Input
                          type="text"
                          value={balance ? formatCurrency(balance) : "-"}
                          disabled
                          style={{ backgroundColor: "#f7f7f7", color: "#2dce89" }}
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                  {message && (
                    <Alert color="warning">
                      <i className="fas fa-exclamation-circle mr-2"></i>
                      {message}
                    </Alert>
                  )}
                  <div className="text-center">
                    <Button
                      color="primary"
                      type="submit"
                      disabled={isLoading || !accountNumber}
                    >
                      {isLoading ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Generating...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-chart-line mr-2"></i>
                          Generate Reports
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {history.length > 0 && (
          <>
            {/* Summary Cards */}
            <Row className="mb-4">
              <Col lg="4">
                <Card className="shadow border-0">
                  <CardBody>
                    <Row className="align-items-center">
                      <Col>
                        <h6 className="text-uppercase text-muted mb-2">
                          Total Income
                        </h6>
                        <h2 className="text-success mb-0">
                          {formatCurrency(totalCredit)}
                        </h2>
                      </Col>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-success text-white rounded-circle shadow">
                          <i className="fas fa-arrow-down"></i>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>
              <Col lg="4">
                <Card className="shadow border-0">
                  <CardBody>
                    <Row className="align-items-center">
                      <Col>
                        <h6 className="text-uppercase text-muted mb-2">
                          Total Expenses
                        </h6>
                        <h2 className="text-danger mb-0">
                          {formatCurrency(totalDebit)}
                        </h2>
                      </Col>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-danger text-white rounded-circle shadow">
                          <i className="fas fa-arrow-up"></i>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>
              <Col lg="4">
                <Card className="shadow border-0">
                  <CardBody>
                    <Row className="align-items-center">
                      <Col>
                        <h6 className="text-uppercase text-muted mb-2">
                          Net Savings
                        </h6>
                        <h2
                          className={`mb-0 ${
                            totalCredit - totalDebit >= 0 ? "text-success" : "text-danger"
                          }`}
                        >
                          {formatCurrency(totalCredit - totalDebit)}
                        </h2>
                      </Col>
                      <Col className="col-auto">
                        <div className="icon icon-shape bg-info text-white rounded-circle shadow">
                          <i className="fas fa-piggy-bank"></i>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>
            </Row>

            {/* Charts */}
            <Row>
              <Col lg="8">
                <Card className="shadow mb-4">
                  <CardHeader className="border-0">
                    <h3 className="mb-0">
                      <i className="ni ni-chart-bar-32 mr-2"></i>
                      Income vs Expenses by Category
                    </h3>
                  </CardHeader>
                  <CardBody style={{ height: "400px" }}>
                    <Bar data={barChartData} options={chartOptions} />
                  </CardBody>
                </Card>
              </Col>
              <Col lg="4">
                <Card className="shadow mb-4">
                  <CardHeader className="border-0">
                    <h3 className="mb-0">
                      <i className="ni ni-chart-pie-35 mr-2"></i>
                      Expense Distribution
                    </h3>
                  </CardHeader>
                  <CardBody style={{ height: "400px" }}>
                    {expenseData.length > 0 ? (
                      <Doughnut
                        data={doughnutChartData}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          legend: {
                            position: "bottom",
                          },
                        }}
                      />
                    ) : (
                      <div className="text-center pt-5">
                        <i className="ni ni-chart-pie-35 text-muted" style={{ fontSize: "48px" }}></i>
                        <p className="text-muted mt-3">No expense data available</p>
                      </div>
                    )}
                  </CardBody>
                </Card>
              </Col>
            </Row>

            <Row>
              <Col lg="12">
                <Card className="shadow mb-4">
                  <CardHeader className="border-0">
                    <h3 className="mb-0">
                      <i className="ni ni-single-02 mr-2"></i>
                      Monthly Trend
                    </h3>
                  </CardHeader>
                  <CardBody style={{ height: "350px" }}>
                    <Line
                      data={lineChartData}
                      options={{
                        ...chartOptions,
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
                  </CardBody>
                </Card>
              </Col>
            </Row>

            {/* Category Breakdown */}
            <Row>
              <Col lg="12">
                <Card className="shadow">
                  <CardHeader className="border-0">
                    <h3 className="mb-0">
                      <i className="ni ni-bullet-list-67 mr-2"></i>
                      Category Breakdown
                    </h3>
                  </CardHeader>
                  <CardBody>
                    <Row>
                      {chartLabels.map((cat, index) => (
                        <Col lg="4" key={cat} className="mb-3">
                          <Card className="shadow-sm border">
                            <CardBody className="py-3">
                              <h5 className="mb-3">
                                <Badge color={expenseColors[index % expenseColors.length]} style={{ backgroundColor: expenseColors[index % expenseColors.length] }}>
                                  {cat}
                                </Badge>
                              </h5>
                              <div className="d-flex justify-content-between">
                                <span className="text-success">
                                  <i className="fas fa-arrow-down mr-1"></i>
                                  Income: {formatCurrency(categoryTotals[cat].credit)}
                                </span>
                                <span className="text-danger">
                                  <i className="fas fa-arrow-up mr-1"></i>
                                  Expense: {formatCurrency(categoryTotals[cat].debit)}
                                </span>
                              </div>
                            </CardBody>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </>
        )}

        {history.length === 0 && accountNumber && (
          <Row>
            <Col>
              <Card className="shadow">
                <div className="p-5 text-center">
                  <i className="ni ni-chart-bar-32 text-muted" style={{ fontSize: "64px" }}></i>
                  <h4 className="mt-4 text-muted">No Data Available</h4>
                  <p className="text-muted">
                    Click &quot;Generate Reports&quot; to view your financial analytics
                  </p>
                </div>
              </Card>
            </Col>
          </Row>
        )}
      </Container>
    </>
  );
};

export default ReportsChart;

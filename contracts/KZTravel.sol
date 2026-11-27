// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @notice Single-token tour deposits. Prices are quoted in token base units.
contract KZTravel is ReentrancyGuard {
    using SafeERC20 for IERC20;
    enum Status { None, Requested, Quoted, Paid, Completed, Cancelled }
    struct Booking {
        address guest;
        uint256 productId;
        uint256 startDate;
        uint256 groupSize;
        bytes32 detailsHash;
        uint256 total;
        uint256 deposit;
        Status status;
    }

    address public immutable manager;
    IERC20 public immutable token;
    uint256 public nextId = 1;
    mapping(uint256 => Booking) public bookings;
    mapping(address => mapping(bytes32 => uint256)) public bookingByHash;
    event BookingRequested(uint256 indexed id, address indexed guest, bytes32 detailsHash);
    event StatusChanged(uint256 indexed id, Status status);

    constructor(IERC20 paymentToken) {
        require(address(paymentToken).code.length > 0, "Token required");
        manager = msg.sender;
        token = paymentToken;
    }
    modifier onlyManager() { require(msg.sender == manager, "Manager only"); _; }

    function requestBooking(uint256 productId, uint256 startDate, uint256 groupSize, bytes32 detailsHash) external returns (uint256 id) {
        require(startDate + 1 days > block.timestamp && groupSize > 0 && groupSize <= 15, "Invalid trip");
        require(detailsHash != bytes32(0) && bookingByHash[msg.sender][detailsHash] == 0, "Invalid or duplicate request");
        id = nextId++;
        bookings[id] = Booking(msg.sender, productId, startDate, groupSize, detailsHash, 0, 0, Status.Requested);
        bookingByHash[msg.sender][detailsHash] = id;
        emit BookingRequested(id, msg.sender, detailsHash);
    }

    function quote(uint256 id, uint256 total) external onlyManager {
        Booking storage b = bookings[id];
        require(b.status == Status.Requested && total > 0, "Not quotable");
        b.total = total;
        b.deposit = (total * 30 + 99) / 100;
        b.status = Status.Quoted;
        emit StatusChanged(id, b.status);
    }
    function pay(uint256 id) external nonReentrant {
        Booking storage b = bookings[id];
        require(msg.sender == b.guest && b.status == Status.Quoted, "Not payable");
        b.status = Status.Paid;
        uint256 beforeBalance = token.balanceOf(address(this));
        token.safeTransferFrom(msg.sender, address(this), b.deposit);
        require(token.balanceOf(address(this)) - beforeBalance == b.deposit, "Unsupported token");
        emit StatusChanged(id, b.status);
    }
    function complete(uint256 id) external onlyManager nonReentrant {
        Booking storage b = bookings[id];
        require(b.status == Status.Paid && block.timestamp >= b.startDate, "Tour not started or unpaid");
        b.status = Status.Completed;
        token.safeTransfer(manager, b.deposit);
        emit StatusChanged(id, b.status);
    }
    function cancel(uint256 id) external nonReentrant {
        Booking storage b = bookings[id];
        require(msg.sender == manager || msg.sender == b.guest, "Booking parties only");
        require(b.status == Status.Requested || b.status == Status.Quoted || b.status == Status.Paid, "Cannot cancel");
        bool refund = b.status == Status.Paid;
        b.status = Status.Cancelled;
        if (refund) token.safeTransfer(b.guest, b.deposit);
        emit StatusChanged(id, b.status);
    }
}
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract MyContract {
    uint256 public number;

    function setNumber(uint256 _number) public {
        number = _number;
    }
}

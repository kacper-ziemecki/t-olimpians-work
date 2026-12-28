// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prezenty (pre) - XXXIV OI, I etap

    Obserwacje:
    1. Suma 1 + 2 + ... + n = n(n + 1) / 2 musi być parzysta. To warunek konieczny.
    2. Jest też wystarczający: cztery kolejne prezenty x, x+1, x+2, x+3 dzielimy na pary
       (x, x+3) i (x+1, x+2) o równych sumach. Zostaje 0 prezentów albo {1, 2, 3}, a 1 + 2 = 3.
    3. Suma jest parzysta dokładnie wtedy, gdy n % 4 wynosi 0 albo 3.
    Złożoność: O(1).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

void solve(){
    int n;
    cin >> n;
    cout << (n % 4 == 0 || n % 4 == 3 ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

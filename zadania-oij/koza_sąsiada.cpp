// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Koza sąsiada (koza) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Działka Bartłomieja ma boki N (wspólny) i W, koza stoi w środku na łańcuchu długości
       R = sqrt(N^2 + W^2) / 2 (sięga do narożników).
    2. Najgłębiej w działkę sąsiada koza wchodzi prostopadle do wspólnego boku:
       M = R - W / 2, więc (W / 2 + M)^2 = (N^2 + W^2) / 4, czyli W = (N^2 - 4M^2) / (4M).
    3. Żeby koza nie wchodziła na działkę sąsiada, łańcuch musi mieć długość W / 2
       = (N^2 - 4M^2) / (8M).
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
    long long N, M;
    cin >> N >> M;
    double wynik = (double)(N * N - 4 * M * M) / (8.0 * M);
    cout << fixed << setprecision(2) << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

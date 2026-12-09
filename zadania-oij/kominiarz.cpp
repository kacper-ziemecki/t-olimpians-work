// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kominiarz (kominiarz) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Cegła rusza ze szczytu z prędkością 0 i ma się zatrzymać na dolnym skraju, więc praca
       wypadkowej siły na obu warstwach sumuje się do zera.
    2. Na warstwie i siła wzdłuż dachu to m g (sin 60 - mu_i cos 60):
       l1 (sin 60 - mu1 cos 60) = l2 (mu2 cos 60 - sin 60).
    3. Po podzieleniu przez cos 60: l2 / l1 = (tg 60 - mu1) / (mu2 - tg 60), tg 60 = sqrt(3).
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
    double mu1, mu2;
    cin >> mu1 >> mu2;
    double tg = sqrt(3.0);
    cout << fixed << setprecision(3) << (tg - mu1) / (mu2 - tg) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

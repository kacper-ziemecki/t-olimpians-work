// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Cukierki (cuk) - XII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. K różnych dodatnich liczb ma sumę co najmniej 1 + 2 + ... + K = K(K+1)/2.
    2. Jeśli N >= K(K+1)/2, to wystarczy woreczki 1, 2, ..., K-1 i resztę do ostatniego
       (będzie w nim >= K cukierków, więc liczby dalej są różne) - odpowiedź TAK.
    3. Przepełnienie: dla K > 2 * 10^9 suma przekracza 10^18 >= N, więc od razu NIE.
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
    long long n, k;
    cin >> n >> k;
    if(k > 2000000000LL){ cout << "NIE" << endl; return; }
    cout << (k * (k + 1) / 2 <= n ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

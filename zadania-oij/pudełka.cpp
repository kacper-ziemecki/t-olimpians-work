// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pudełka (pudelka) - VII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Pudełka włożone jedno w drugie tworzą łańcuch o ściśle rosnących rozmiarach,
       a w pokoju stoi tyle pudełek, ile jest łańcuchów.
    2. Pudełka tego samego rozmiaru muszą być w różnych łańcuchach, więc wynik >= największa
       krotność rozmiaru. Tyle wystarcza: k-te pudełko każdego rozmiaru wkładamy do k-tego łańcucha.
    3. Rozmiary są posortowane - liczymy najdłuższy blok równych liczb.
    Złożoność: O(N).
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
    int best = 0, cnt = 0;
    long long prev = -1;
    for(int i = 0; i < n; i++){
        long long x;
        cin >> x;
        cnt = (x == prev) ? cnt + 1 : 1;
        prev = x;
        best = max(best, cnt);
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

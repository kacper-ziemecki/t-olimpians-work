// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Codziennie trzeba wyjac najwieksza i najmniejsza kwote, wiec trzymamy dwa kopce: max i min.
// 2. Rachunek wyjety z jednego kopca zostaje w drugim. Tablica ile[kwota] mowi, ile rachunkow jest naprawde w urnie, a nieaktualne wpisy pomijamy.
// 3. Kazdy rachunek wchodzi i wychodzi z kopca raz, wiec calosc dziala w O(m log m).
// 4. Suma nagrod moze nie miescic sie w int.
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

int ile[1000005];

// zdejmuje z kopca pierwszy rachunek, ktory jest jeszcze w urnie
template<typename K> int wyjmij(K &k){
    while(!ile[k.top()]) k.pop();
    int x = k.top();
    k.pop();
    ile[x]--;
    return x;
}

void solve(){
    int n;
    cin >> n;
    priority_queue<int> mx;
    priority_queue<int, vector<int>, greater<int>> mn;
    long long wyn = 0;
    while(n--){
        int k, x;
        cin >> k;
        while(k--){
            cin >> x;
            ile[x]++;
            mx.push(x);
            mn.push(x);
        }
        int a = wyjmij(mx), b = wyjmij(mn);
        wyn += a - b;
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

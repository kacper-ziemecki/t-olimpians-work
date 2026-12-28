// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda mile trasy rozpatrujemy osobno: paliwo na nia kupujemy na jednej z minietych stacji.
// 2. Paliwo na mile od x do x + 1 mozna kupic na stacji w punkcie s, gdy x + 1 - s <= p, bo inaczej
//    nie zmiesci sie w zbiorniku razem z paliwem na wczesniejsze mile.
// 3. Placimy wiec najnizsza cene w oknie dlugosci p. To minimum liczymy kolejka monotoniczna.
// 4. Trasa ma najwyzej milion mil, wiec calosc dziala w O(n + dlugosc trasy).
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
    int p, n;
    cin >> p >> n;
    deque<pair<int,int>> q;             // (polozenie, cena), ceny rosna
    long long wyn = 0;
    int x = 0;                          // ile mil juz przejechalismy
    while(n--){
        int c, d;
        cin >> c >> d;
        while(!q.empty() && q.back().second >= c) q.pop_back();
        q.push_back({x, c});
        for(int kon = x + d; x < kon; x++){
            while(x + 1 - q.front().first > p) q.pop_front();
            wyn += q.front().second;
        }
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

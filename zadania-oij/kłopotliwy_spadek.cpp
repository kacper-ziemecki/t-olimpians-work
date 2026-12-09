// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kłopotliwy spadek (spadek) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Kwadrat o boku s dzielimy na prostokąty s x a oraz s x (s - a).
       Obwody: N = 2(s + a), M = 2(s + s - a).
    2. Dodając: N + M = 6s, więc s = (N + M) / 6, a = N / 2 - s.
    3. Pole Antosia to s * a, wypisujemy z dokładnością do 0.01.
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
    double N, M;
    cin >> N >> M;
    double s = (N + M) / 6, a = N / 2 - s;
    cout << fixed << setprecision(2) << s * a << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

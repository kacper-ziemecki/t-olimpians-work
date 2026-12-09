// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gra w skakanie (gra) - XIII MOI, zawody indywidualne, etap I

    Obserwacje:
    1. Skok to para pól (i, j), i < j, w tym samym kolorze, z j - i należącym do {a, b, c}.
    2. Długości a, b, c mogą się powtarzać - liczymy każdą różną długość tylko raz
       (inaczej tę samą parę policzylibyśmy kilka razy).
    3. Dla każdej różnej długości d przechodzimy po wszystkich i i sprawdzamy s[i] == s[i + d].
    Złożoność: O(n).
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
    int n, a, b, c;
    string s;
    cin >> n >> a >> b >> c >> s;
    set<int> d = {a, b, c}; // różne długości skoków
    long long wynik = 0;
    for(int x : d)
        for(int i = 0; i + x < n; i++)
            if(s[i] == s[i + x]) wynik++;
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

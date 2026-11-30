// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby pechowe (pec) - XIV OIJ, I etap (tura ukryta)

    Obserwacje:
    1. Klasyczne DP po cyfrach: liczby od 0 do N z zerami wiodącymi (zera nie zmieniają sumy cyfr
       i nie tworzą fragmentu "13"), zero nie jest pechowe.
    2. Stan: pozycja, dotychczasowa suma cyfr (> 13 od razu odrzucamy), czy poprzednia cyfra to 1,
       czy już wystąpiło "13", czy prefiks jest równy prefiksowi N (tight).
    3. Stany bez tight zapamiętujemy - wynik nie zależy od tego, jaki był prefiks N.
    Złożoność: O(cyfry * 14 * 2 * 2 * 10).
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

string d;               // cyfry N
long long memo[16][14][2][2];
bool vis[16][14][2][2];

long long go(int pos, int sum, int last1, int found, bool tight){
    if(pos == (int)d.size()) return sum == 13 && found;
    if(!tight && vis[pos][sum][last1][found]) return memo[pos][sum][last1][found];
    long long res = 0;
    int lim = tight ? d[pos] - '0' : 9;
    for(int c = 0; c <= lim; c++){
        if(sum + c > 13) break;
        res += go(pos + 1, sum + c, c == 1, found || (last1 && c == 3), tight && c == lim);
    }
    if(!tight){ vis[pos][sum][last1][found] = true; memo[pos][sum][last1][found] = res; }
    return res;
}

void solve(){
    long long n;
    cin >> n;
    d = to_string(n);
    cout << go(0, 0, 0, 0, true) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}

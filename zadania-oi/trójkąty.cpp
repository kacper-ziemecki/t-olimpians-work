// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z kazdej trojki da sie zbudowac trojkat <=> suma dwoch najkrotszych odcinkow jest wieksza od najdluzszego.
// 2. Wystarczy pamietac 2 najmniejsze i 1 najwiekszy odcinek (O(1) pamieci).
// 3. Ulamki porownujemy dokladnie, mnozac na krzyz - wartosci mieszcza sie w long long.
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

typedef long long ll;
struct U{ ll a, b; }; // ulamek a/b

bool operator<(const U &x, const U &y){ return x.a * y.b < y.a * x.b; }

void solve(){
    int n;
    cin >> n;
    U m1{10000, 1}, m2{10000, 1}, mx{0, 1}; // dwa najmniejsze i najwiekszy
    while(n--){
        U x;
        char c;
        cin >> x.a >> c >> x.b;
        if(x < m1) m2 = m1, m1 = x;
        else if(x < m2) m2 = x;
        if(mx < x) mx = x;
    }
    // m1 + m2 > mx po sprowadzeniu do wspolnego mianownika
    bool ok = (m1.a * m2.b + m2.a * m1.b) * mx.b > mx.a * m1.b * m2.b;
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

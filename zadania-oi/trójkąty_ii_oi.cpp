// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Po posortowaniu wystarczy sprawdzac trojki sasiednich liczb: a[i] + a[i+1] > a[i+2].
// 2. Jesli zadna trojka nie tworzy trojkata, to ciag rosnie co najmniej jak liczby Fibonacciego.
// 3. 45-ta liczba Fibonacciego przekracza miliard, wiec wsrod 45 liczb zawsze jest trojkat -
//    wystarczy wczytac pierwsze 50 liczb (ciag moze byc bardzo dlugi).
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
    vector<long long> a;
    long long x;
    while(a.size() < 50 && cin >> x && x) a.pb(x);
    sort(a.begin(), a.end());
    for(int i = 0; i + 2 < (int)a.size(); i++)
        if(a[i] + a[i + 1] > a[i + 2]){
            cout << a[i] << ' ' << a[i + 1] << ' ' << a[i + 2] << endl;
            return;
        }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}

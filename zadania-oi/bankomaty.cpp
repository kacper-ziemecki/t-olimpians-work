// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Pobranie kwoty K to zapis K w systemie o podstawie -2: parzyste i daja +2^i, nieparzyste -2^i.
// 2. Zwrot kwoty K to zapis -K, czyli to samo, tylko parzyste i nieparzyste zamieniaja sie rolami.
// 3. Zapis jest jedyny i idzie od najmlodszego bitu. Gdy potrzebna jest "jedynka" o ujemnej wadze, do wyzszej pozycji przechodzi 1.
// 4. Mamy tylko 100 bankomatow, wiec jesli po 100 pozycjach cos zostaje, odpowiedzia jest NIE.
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

// ujemna = parzystosc pozycji, ktore maja ujemna wage
void zapis(const vector<int> &b, int ujemna){
    vector<int> wyn;
    int c = 0; // przeniesienie
    for(int i = 0; i < 100; i++){
        int t = b[i] + c, cyfra = t & 1;
        if(cyfra) wyn.pb(i);
        c = (i % 2 == ujemna ? t + cyfra : t - cyfra) / 2;
    }
    if(c){
        cout << "NIE" << endl;
        return;
    }
    for(int i = (int)wyn.size() - 1; i >= 0; i--) cout << wyn[i] << (i ? ' ' : '\n');
}

void solve(){
    int n;
    cin >> n;
    while(n--){
        string s;
        cin >> s;
        vector<int> b(100); // 10^30 < 2^100
        for(int &bit : b){
            int r = 0;
            for(char &c : s){ // dzielenie pisemne przez 2
                int d = r * 10 + c - '0';
                c = '0' + d / 2;
                r = d % 2;
            }
            bit = r;
        }
        zapis(b, 1); // pobranie
        zapis(b, 0); // zwrot
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
